import { app, dialog } from 'electron'
import path from 'path'
import { Playlist, Track } from '../../../types/core'
import { DecodingAudioController } from '../DecodingAudioModule'
import { FileStorageController } from '../FileStorageModule'
import { FileStorageService } from '../FileStorageModule/service'
import { PlaylistsController } from '../PlaylistsModule'
import { SessionController } from '../SessionModule'
import { AUDIO_REGEX } from './constants'
import { TracksController } from './controller'
import { parseTracksFromPaths } from './utils'

export class TracksService {
  static deleteTracks(trackIdsToDelete: Track['id'][]) {
    const tracks = TracksController.getAllTracks()

    const updatedTracksById: Record<string, Track> = {}
    const updatedTrackAllIds: string[] = []

    tracks.allIds.forEach((trackId) => {
      if (trackIdsToDelete.includes(trackId)) {
        const userDataPath = app.getPath('userData')
        const trackDir = path.join(userDataPath, 'tracks', trackId)
        FileStorageController.removeDir(trackDir)
        return
      }
      updatedTrackAllIds.push(trackId)
      updatedTracksById[trackId] = tracks.byId[trackId]
    })

    TracksController.updateTracks({
      byId: updatedTracksById,
      allIds: updatedTrackAllIds
    })
  }

  static async saveTracksToCurrentPlaylist(
    newTracks: Track[],
    onStatusChanges: (id: string, status: string) => void
  ) {
    const tracks = TracksController.getAllTracks()
    const session = SessionController.getSessionTemp()

    const currentPlaylistId = session.playlistId
    const currentPlaylist = PlaylistsController.getPlaylist(currentPlaylistId)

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

    TracksController.updateTracks({
      byId: updatedTracksById,
      allIds: updatedTrackIds
    })

    // Update playlist with new track references
    const updatedPlaylist: Playlist = {
      ...currentPlaylist,
      trackIds: [...currentPlaylist.trackIds, ...newTrackIds],
      updatedAt: Date.now()
    }

    PlaylistsController.updatePlaylist(currentPlaylistId, updatedPlaylist)

    DecodingAudioController.decodeTracksByIds(newTrackIds, onStatusChanges).catch((error) => {
      console.error('decodeTracks error', error)
      throw new Error('decoding audio error')
    })
  }

  static async importTracksFromFiles(onStatusChanges: (id: string, status: string) => void) {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav', 'flac', 'm4a'] }]
    })

    if (result.canceled) return

    const tracks = await parseTracksFromPaths(result.filePaths)
    return await TracksController.saveTracksToCurrentPlaylist(tracks, onStatusChanges)
  }

  static async importTracksFromFolders(onStatusChanges: (id: string, status: string) => void) {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'multiSelections']
    })

    if (result.canceled) return
    const filePaths = result.filePaths.flatMap((path) =>
      FileStorageService.walkDirectory(path, AUDIO_REGEX)
    )
    const tracks = await parseTracksFromPaths(filePaths)
    return await TracksController.saveTracksToCurrentPlaylist(tracks, onStatusChanges)
  }
}
