import { Track, Tracks } from '../../../types/core'
import store from '../../store'
import { FileStorageController } from '../FileStorageModule'
import { TracksService } from './service'

export class TracksController {
  static getAllTracks(): Tracks {
    const tracks = store.get('tracks')
    return tracks
  }

  static getTrack(trackId: Track['id']): Track {
    const track = store.get('tracks').byId[trackId]

    if (!track) throw new Error('track not found')

    return track
  }

  static updateTracks(updatedTracks: Partial<Tracks>) {
    const tracks = TracksController.getAllTracks()
    store.set('tracks', {
      ...tracks,
      ...updatedTracks
    })
  }

  static updateTrack(trackId: string, updatedTrack: Partial<Track>) {
    const tracks = TracksController.getAllTracks()
    store.set('tracks', {
      ...tracks,
      byId: {
        ...tracks.byId,
        [trackId]: updatedTrack
      }
    })
  }

  static async loadTrackWaveform(waveformPath: Track['waveformMetadata']['waveformPath']) {
    if (!waveformPath) throw new Error('waveformPath is not defined')

    return await FileStorageController.readFileAsJson(waveformPath)
  }

  static deleteTracks(trackIdsToDelete: Track['id'][]) {
    TracksService.deleteTracks(trackIdsToDelete)
  }

  static async saveTracksToCurrentPlaylist(
    newTracks: Track[],
    onStatusChanges: (id: string, status: string) => void
  ) {
    await TracksService.saveTracksToCurrentPlaylist(newTracks, onStatusChanges)
  }

  static async importTracksFromFiles(onStatusChanges: (id: string, status: string) => void) {
    return TracksService.importTracksFromFiles(onStatusChanges)
  }

  static async importTracksFromFolders(onStatusChanges: (id: string, status: string) => void) {
    return TracksService.importTracksFromFolders(onStatusChanges)
  }
}
