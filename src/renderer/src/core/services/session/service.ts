import { Api } from '@renderer/core/api'
import {
  PlayNextTrackParams,
  PlayPrevTrackParams,
  SaveSessionParams,
  SessionServiceIE,
  TrackNavigationResult
} from './types'

class SessionService implements SessionServiceIE {
  private api: Api

  private static _instance: SessionService | null = null
  static instance() {
    if (!this._instance) this._instance = new SessionService()
    return this._instance
  }

  constructor() {
    this.api = Api.instance()
  }

  async initSession() {
    try {
      return await this.api.getSessionService().initSession()
    } catch {
      throw new Error('init session error')
    }
  }

  async loadSession() {
    return await this.api.getSessionService().getSession()
  }

  saveSession({ playlistId, trackState }: SaveSessionParams) {
    this.api.getSessionService().setSession(playlistId, trackState)
  }

  playNextTrack({
    playlists,
    currentPlaylistId,
    currentTrackId,
    playMode
  }: PlayNextTrackParams): TrackNavigationResult {
    const currentPlaylist = playlists.byId[currentPlaylistId]

    const currentTrackIndex = currentPlaylist.trackIds.indexOf(currentTrackId)
    const isLast = currentPlaylist.trackIds.length === currentTrackIndex + 1

    if (isLast) {
      if (playMode === 'playlist') {
        return {
          targetPlaylistId: currentPlaylistId,
          targetTrackId: currentPlaylist.trackIds[0]
        }
      }

      const currentPlaylistIndex = playlists.allIds.indexOf(currentPlaylistId)
      const nextPlaylistId = playlists.allIds[currentPlaylistIndex + 1] ?? playlists.allIds[0]

      const nextPlaylist = playlists.byId[nextPlaylistId]
      const nextTrackId = nextPlaylist?.trackIds?.[0] ?? ''

      return {
        targetPlaylistId: nextPlaylistId,
        targetTrackId: nextTrackId
      }
    }

    const nextTrackId = currentPlaylist.trackIds[currentTrackIndex + 1]

    return {
      targetPlaylistId: currentPlaylistId,
      targetTrackId: nextTrackId
    }
  }

  playPrevTrack({
    playlists,
    tracks,
    currentPlaylistId,
    currentTrackState,
    playMode
  }: PlayPrevTrackParams): TrackNavigationResult {
    const currentTrack = tracks.byId[currentTrackState.trackId]
    const duration = currentTrack?.duration ?? 0

    if (duration > 0 && currentTrackState.timePosition / duration > 0.2) {
      return {
        targetPlaylistId: currentPlaylistId,
        targetTrackId: currentTrackState.trackId
      }
    }

    const currentPlaylist = playlists.byId[currentPlaylistId]

    const currentTrackIndex = currentPlaylist.trackIds.indexOf(currentTrackState.trackId)

    if (currentTrackIndex === 0) {
      if (playMode === 'playlist') {
        const lastTrackId = currentPlaylist.trackIds[currentPlaylist.trackIds.length - 1] ?? ''

        return {
          targetPlaylistId: currentPlaylistId,
          targetTrackId: lastTrackId
        }
      }

      const currentPlaylistIndex = playlists.allIds.indexOf(currentPlaylistId)
      const prevPlaylistId =
        playlists.allIds[currentPlaylistIndex - 1] ?? playlists.allIds[playlists.allIds.length - 1]

      const prevPlaylist = playlists.byId[prevPlaylistId]
      const prevTrackId = prevPlaylist?.trackIds?.[prevPlaylist.trackIds.length - 1] ?? ''

      return {
        targetPlaylistId: prevPlaylist.id,
        targetTrackId: prevTrackId
      }
    }

    const prevTrackId = currentPlaylist.trackIds[currentTrackIndex - 1]
    return {
      targetPlaylistId: currentPlaylistId,
      targetTrackId: prevTrackId
    }
  }

  selectTrack(id: string) {
    this.api.getSessionService().setActiveTrack(id)
  }
}

export const sessionService = SessionService.instance()
