import { SessionServiceIE } from '@renderer/core/api/types/api'
import { Session, Track } from 'src/types/core'
import { BaseService } from '../baseService'

export class SessionService extends BaseService implements SessionServiceIE {
  initSession = async () => {
    return await this.bridge.session.initSession()
  }
  getSession = async () => {
    return await this.bridge.session.getSession()
  }
  setSession = async (playlistId: Session['playlistId'], trackState: Session['trackState']) => {
    await this.bridge.session.setSession(playlistId, trackState)
  }

  setActiveTrack = async (trackId: Track['id']) => {
    await this.bridge.session.setActiveTrack(trackId)
  }
}
