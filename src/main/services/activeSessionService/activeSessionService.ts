import type { Playlist, Session, Track } from '../../../types/core'
import store from '../../store'

export function getSession(): Session {
  const session = store.get('session')
  const playlists = store.get('playlists')
  const tracks = store.get('tracks')

  const defaultPlaylistId = playlists.allIds[0]
  const playlistId = playlists.byId[session.playlistId] ? session.playlistId : defaultPlaylistId
  // TODO Пересмотреть коректно ли работает, возможен баг из за дефолтного стора

  const playlist = playlists.byId[playlistId]

  const trackExists =
    playlist.trackIds.includes(session.trackState.trackId) &&
    tracks.byId[session.trackState.trackId]

  const validTrackId = trackExists ? session.trackState.trackId : (playlist.trackIds[0] ?? null)

  const updated: Session = {
    playlistId,
    trackState: {
      trackId: validTrackId,
      timePosition: trackExists ? session.trackState.timePosition : 0
    }
  }
  // TODO Пересмотреть апдейт стейта на каждый getSession, возможно будет лучше реализовать инициализирующий запрос, что бы провалидировать стейт, а getSession упростить просто до возврата сессии

  store.set('session', updated)
  return updated
}

export function setActiveTrack(trackId: Track['id']): void {
  const session = store.get('session')
  store.set('session', {
    ...session,
    trackState: {
      trackId,
      timePosition: 0
    }
  })
}

export function setSession(playlistId: Playlist['id'], trackState: Session['trackState']): void {
  store.set('session', { playlistId, trackState })
}
