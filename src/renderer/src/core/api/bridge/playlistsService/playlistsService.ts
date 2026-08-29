import { PlaylistsServiceIE } from '@renderer/core/api/types/api'
import { Playlist } from 'src/types/core'
import { BaseService } from '../baseService'

export class PlaylistsService extends BaseService implements PlaylistsServiceIE {
  getPlaylists = async () => {
    return await this.bridge.playlists.getPlaylists()
  }
  getPlaylist = async (playlistId: Playlist['id']) => {
    return await this.bridge.playlists.getPlaylist(playlistId)
  }
}
