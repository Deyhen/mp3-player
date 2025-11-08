import { Playlist, Track } from 'src/types/core'
import { BaseService } from '../baseService'
import { SessionServiceIE } from '@renderer/api/types/api'

export class SessionService extends BaseService implements SessionServiceIE {
  async getSession() {
    return await this.bridge.session.getSession()
  }
  async setSession(
    playlistId: Playlist['id'],
    trackState: { timePosition: number; trackId?: Track['id'] }
  ) {
    await this.bridge.session.setSession(playlistId, trackState)
  }

  async setActiveTrack(trackId: Track['id']) {
    await this.bridge.session.setActiveTrack(trackId)
  }
}
