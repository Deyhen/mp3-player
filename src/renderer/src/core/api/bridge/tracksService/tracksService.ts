import { TracksServiceIE } from '@renderer/core/api/types/api'
import { Playlist, Track } from 'src/types/core'
import { BaseService } from '../baseService'

export class TracksService extends BaseService implements TracksServiceIE {
  deleteTracks = async (trackIds: Track['id'][], playlistId: Playlist['id']) => {
    return await this.bridge.tracks.deleteTracks(trackIds, playlistId)
  }
  getTracks = async () => {
    return await this.bridge.tracks.getTracks()
  }
  getTrack = async (trackId: Track['id']) => {
    return await this.bridge.tracks.getTrack(trackId)
  }

  listenTracksProcessing = (
    callback: ({
      trackId,
      status
    }: {
      trackId: Track['id']
      status: Track['decodingStatus']
    }) => void
  ): VoidFunction => {
    return this.bridge.tracks.tracksProcessing(callback)
  }
}
