import { dialog } from 'electron'
import { parseFile } from 'music-metadata'
import path from 'path'
import fs from 'fs'
import type { Playlist, Track } from '../../types/global'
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
  const playlists = store.get('playlists') ?? []
  const current = playlists[0] ?? { id: 1, name: 'Default', tracks: [] }

  const updated: Playlist = {
    ...current,
    tracks: [...current.tracks, ...newTracks]
  }

  const updatedPlaylists = [updated, ...playlists.slice(1)]
  store.set('playlists', updatedPlaylists)

  return updated.tracks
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

export function deleteTracks(tracks: Track['id'][], playlist: Playlist) {
  const updatedTracks = playlist.tracks.filter((track) => !tracks.includes(track.id))
  const allPlaylists = getAllPlaylists()

  const updatedPlaylists = allPlaylists.map((p) =>
    p.id === playlist.id ? { ...p, tracks: updatedTracks } : p
  )

  store.set('playlists', updatedPlaylists)
  return updatedPlaylists
}

export function getAllPlaylists(): Playlist[] {
  const playlists = store.get('playlists')
  return playlists ?? []
}
