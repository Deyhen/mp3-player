import { PlaylistsServiceIE } from '@renderer/core/api/types/api'
import { BaseService } from '../baseService'

export class PlaylistsService extends BaseService implements PlaylistsServiceIE {
  getPlaylists = async () => {
    return await this.bridge.playlists.getPlaylists()
  }
}
