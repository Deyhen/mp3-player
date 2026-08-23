import { dialog } from 'electron'
import fs from 'fs'
import { parseFile } from 'music-metadata'
import path from 'path'
import type { Playlist, Playlists, Track, Tracks } from '../../types/core'
import store from '../store'

const AUDIO_REGEX = /\.(mp3|wav|flac|m4a)$/i

function walkDirectory(dirPath: string): string[] {
  const result: string[] = []
  const entries = fs.readdirSync(dirPath)

  for (const entry of entries) {
    const full = path.join(dirPath, entry)
    const stats = fs.statSync(full)
    if (stats.isDirectory()) {
      result.push(...walkDirectory(full))
    } else if (AUDIO_REGEX.test(full)) {
      result.push(full)
    }
  }

  return result
}

async function parseTracksFromPaths(paths: string[]): Promise<Track[]> {
  const parsed = await Promise.all(
    paths.map(async (file) => {
      try {
        const metadata = await parseFile(file)
        return {
          id: crypto.randomUUID(),
          path: file,
          title: metadata.common.title ?? path.basename(file),
          artist: metadata.common.artist ?? 'Unknown',
          duration: metadata.format.duration ?? 0
        }
      } catch {
        return null
      }
    })
  )

  return parsed.filter(Boolean) as Track[]
}

function saveTracksToCurrentPlaylist(newTracks: Track[]): Track[] {
  const playlists = store.get('playlists')
  const tracks = store.get('tracks')
  const session = store.get('session')

  const currentPlaylistId = session.playlistId
  const currentPlaylist = playlists.byId[currentPlaylistId]

  // Add new tracks to normalized store
  const updatedTracksById = { ...tracks.byId }
  const updatedTrackIds = [...tracks.allIds]
  const newTrackIds: string[] = []

  for (const track of newTracks) {
    updatedTracksById[track.id] = track
    if (!updatedTrackIds.includes(track.id)) {
      // TODO Пересмотреть насколько нужна проверка
      updatedTrackIds.push(track.id)
    }
    newTrackIds.push(track.id)
  }

  store.set('tracks', {
    byId: updatedTracksById,
    allIds: updatedTrackIds
  })

  // Update playlist with new track references
  const updatedPlaylist: Playlist = {
    ...currentPlaylist,
    trackIds: [...currentPlaylist.trackIds, ...newTrackIds],
    updatedAt: Date.now()
  }

  store.set('playlists', {
    ...playlists,
    byId: {
      ...playlists.byId,
      [currentPlaylistId]: updatedPlaylist
    }
  })

  // Return all tracks for the updated playlist
  return updatedPlaylist.trackIds.map((id) => updatedTracksById[id])
}

export async function importMusicFromFiles(): Promise<Track[]> {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav', 'flac', 'm4a'] }]
  })

  if (result.canceled) return []

  const tracks = await parseTracksFromPaths(result.filePaths)
  return saveTracksToCurrentPlaylist(tracks)
}

export async function importMusicFromFolders(): Promise<Track[]> {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory', 'multiSelections']
  })

  if (result.canceled) return []

  const filePaths = result.filePaths.flatMap(walkDirectory)
  const tracks = await parseTracksFromPaths(filePaths)
  return saveTracksToCurrentPlaylist(tracks)
}

export function deleteTracks(
  trackIdsToDelete: Track['id'][],
  playlistId: Playlist['id']
): Playlists {
  const playlists = store.get('playlists')
  const tracks = store.get('tracks')
  const playlist = playlists.byId[playlistId]

  if (!playlist) {
    return getAllPlaylists()
  }

  // Remove track IDs from the playlist
  const updatedPlaylist: Playlist = {
    ...playlist,
    trackIds: playlist.trackIds.filter((id) => !trackIdsToDelete.includes(id)),
    updatedAt: Date.now()
  }

  // Update playlists store
  store.set('playlists', {
    ...playlists,
    byId: {
      ...playlists.byId,
      [playlistId]: updatedPlaylist
    }
  })

  // TODO Пересмотреть механизм удаления песен. Возможно есть вариант оптимизировать его. На ум приходит хранить в треке запись про его использование в плейлистах, но может спровоцировать цикличные зависимости

  // Remove tracks that are no longer referenced by any playlist
  const allPlaylistTrackIds = new Set<string>()
  const updatedPlaylists = store.get('playlists')

  for (const id of updatedPlaylists.allIds) {
    for (const trackId of updatedPlaylists.byId[id].trackIds) {
      allPlaylistTrackIds.add(trackId)
    }
  }

  const updatedTracksById: Record<string, Track> = {}
  const updatedTrackAllIds: string[] = []

  for (const trackId of tracks.allIds) {
    if (allPlaylistTrackIds.has(trackId)) {
      updatedTracksById[trackId] = tracks.byId[trackId]
      updatedTrackAllIds.push(trackId)
    }
  }

  store.set('tracks', {
    byId: updatedTracksById,
    allIds: updatedTrackAllIds
  })

  return getAllPlaylists()
}

export function getAllPlaylists(): Playlists {
  const playlists = store.get('playlists')
  return playlists
}

export function getAllTracks(): Tracks {
  const tracks = store.get('tracks')
  return tracks
}

// export function getTracksByIds(trackIds: Track['id'][]): Track[] {
//   const tracks = store.get('tracks')
//   return trackIds.map((id) => tracks.byId[id]).filter(Boolean)
// }
