import { Playlist, Playlists, Track } from '../../../types/core'
import store from '../../store'
import { PlaylistsService } from './service'

export class PlaylistsController {
  static getAllPlaylists(): Playlists {
    return store.get('playlists')
  }

  static getPlaylist(playlistId: Playlist['id']): Playlist {
    const playlist = store.get('playlists').byId[playlistId]

    if (!playlist) throw new Error('playlist not found')

    return playlist
  }

  static updatePlaylists(updatedPlaylists: Partial<Playlists>) {
    const playlists = PlaylistsController.getAllPlaylists()
    store.set('playlists', {
      ...playlists,
      ...updatedPlaylists
    })
  }

  static updatePlaylist(playlistId: string, updatedPlaylist: Partial<Playlist>) {
    const playlists = PlaylistsController.getAllPlaylists()
    store.set('playlists', {
      ...playlists,
      byId: {
        ...playlists.byId,
        [playlistId]: updatedPlaylist
      }
    })
  }

  static deleteTracksFromPlaylist(trackIdsToDelete: Track['id'][], playlistId: Playlist['id']) {
    PlaylistsService.deleteTracksFromPlaylist(trackIdsToDelete, playlistId)
  }
}
