import { Session, Track } from '../../../types/core'
import store from '../../store'
import { SessionService } from './service'

export class SessionController {
  static getSession(): Session {
    return store.get('session')
  }

  static updateSession(updatedSession: Partial<Session>) {
    const session = SessionController.getSession()
    store.set('session', {
      ...session,
      ...updatedSession
    })
  }

  static initSession(): Session {
    const updated = SessionService.initSession()

    SessionController.updateSession(updated)
    return updated
  }

  static setActiveTrack(trackId: Track['id']): void {
    SessionController.updateSession({
      trackState: {
        trackId,
        timePosition: 0
      }
    })
  }
}
