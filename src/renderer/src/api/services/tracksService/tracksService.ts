import { Playlist, Track } from 'src/types/core'
import { BaseService } from '../baseService'
import { TracksServiceIE } from '@renderer/api/types/api'

export class TracksService extends BaseService implements TracksServiceIE {
  async deleteTracks(trackIds: Track['id'][], playlist: Playlist) {
    return await this.bridge.tracks.deleteTracks(trackIds, playlist)
  }
}
