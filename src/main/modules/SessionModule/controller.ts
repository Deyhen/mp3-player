import { Playlist, Session, Track } from '../../../types/core'
import store from '../../store'
import { PlaylistsController } from '../PlaylistsModule'
import { TracksController } from '../TracksModule'

export class SessionController {
  static getSessionTemp(): Session {
    return store.get('session')
  }
  static getSession(): Session {
    const session = SessionController.getSessionTemp()
    const playlists = PlaylistsController.getAllPlaylists()
    const tracks = TracksController.getAllTracks()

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

    store.set('session', updated)
    return updated
  }

  static setActiveTrack(trackId: Track['id']): void {
    const session = SessionController.getSessionTemp()
    store.set('session', {
      ...session,
      trackState: {
        trackId,
        timePosition: 0
      }
    })
  }

  static setSession(playlistId: Playlist['id'], trackState: Session['trackState']): void {
    store.set('session', { playlistId, trackState })
  }
}
