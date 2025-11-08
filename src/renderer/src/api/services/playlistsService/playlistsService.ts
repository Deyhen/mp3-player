import { PlaylistsServiceIE } from '@renderer/api/types/api'
import { BaseService } from '../baseService'

export class PlaylistsService extends BaseService implements PlaylistsServiceIE {
  async getPlaylists() {
    return await this.bridge.playlists.getPlaylists()
  }
}
