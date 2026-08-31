import { PlaylistsController } from '../PlaylistsModule'
import { TracksController } from '../TracksModule'
import { SessionController } from './controller'

export class SessionService {
  static initSession() {
    const session = SessionController.getSession()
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

    return {
      playlistId,
      trackState: {
        trackId: validTrackId,
        timePosition: trackExists ? session.trackState.timePosition : 0
      }
    }
  }
}
