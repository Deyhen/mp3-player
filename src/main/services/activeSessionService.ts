import { Playlist, Track } from '../../types/global'
import store, { ActiveSession } from '../store'
import { getAllPlaylists } from './musicService'

export function getActiveSession(): ActiveSession {
  const activeSession = store.get('activeSession') ?? {}
  const playlists = getAllPlaylists()

  const defaultPlaylist = playlists[0]

  const playlist = playlists.find((p) => p.id === activeSession.activePlaylistId) ?? defaultPlaylist

  const trackExists = playlist.tracks.some((t) => t.id === activeSession.trackState.trackId)
  const validTrackId = trackExists ? activeSession.trackState.trackId : playlist.tracks[0]?.id

  const updated: ActiveSession = {
    activePlaylistId: playlist?.id,
    trackState: {
      trackId: validTrackId,
      timePosition: activeSession.trackState.timePosition ?? 0
    }
  }

  store.set('activeSession', updated)
  return updated
}

export function setActiveTrack(activeTrackId: Track['id']) {
  const session = getActiveSession()
  store.set('activeSession', { ...session, activeTrackId })
}

export function setActiveSession(
  activePlaylistId: Playlist['id'],
  trackState: { timePosition: number; trackId: Track['id'] }
) {
  store.set('activeSession', { activePlaylistId, trackState })
}
