import { Api } from '@renderer/core/api'
import { Playlist, Track } from 'src/types/core'
import { CollectionServiceIE } from './types'

class CollectionService implements CollectionServiceIE {
  private api: Api

  private static _instance: CollectionService | null = null
  static instance() {
    if (!this._instance) this._instance = new CollectionService()
    return this._instance
  }

  constructor() {
    this.api = Api.instance()
  }

  async loadCollection() {
    try {
      const loadedPlaylists = await this.api.getPlaylistsService().getPlaylists()
      const loadedTracks = await this.api.getTracksService().getTracks()

      return {
        loadedPlaylists,
        loadedTracks
      }
    } catch {
      throw new Error('collectin load error')
    }
  }

  async loadPlaylist(playlistId: Playlist['id']) {
    try {
      const loadedPlaylist = await this.api.getPlaylistsService().getPlaylist(playlistId)

      return loadedPlaylist
    } catch {
      throw new Error('playlist load error')
    }
  }

  async loadTrack(trackId: Track['id']) {
    try {
      const loadedTrack = await this.api.getTracksService().getTrack(trackId)

      return loadedTrack
    } catch {
      throw new Error('track load error')
    }
  }

  listenTaskProcessing(
    callback: ({
      trackId,
      status
    }: {
      trackId: Track['id']
      status: Track['waveformMetadata']['waveformStatus']
    }) => void
  ): VoidFunction {
    return this.api.getTracksService().listenTracksProcessing(callback)
  }

  async importTracksFromFiles() {
    try {
      return await this.api.getFileManagerService().importFiles()
    } catch {
      throw new Error('import files error')
    }
  }
  async importTracksFromFolders() {
    try {
      return await this.api.getFileManagerService().importFolders()
    } catch {
      throw new Error('import files error')
    }
  }
  async deleteTracks(ids: Track['id'][], targetPlaylistId: Playlist['id']) {
    await this.api.getTracksService().deleteTracks(ids, targetPlaylistId)
  }
}

export const collectionService = CollectionService.instance()
