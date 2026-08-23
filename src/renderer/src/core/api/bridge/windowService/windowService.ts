import { WindowServiceIE } from '@renderer/core/api/types/api'
import { BaseService } from '../baseService'

export class WindowService extends BaseService implements WindowServiceIE {
  closeWindow = () => this.bridge.window.close()
  minimizeWindow = () => this.bridge.window.minimize()
}
