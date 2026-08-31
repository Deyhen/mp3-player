import { ConfigType, SortTypes } from '../../../types/core'
import store from '../../store'

export class ConfigController {
  static getConfig(): ConfigType {
    return store.get('config')
  }

  static updateConfig(updatedConfig: Partial<ConfigType>) {
    const config = ConfigController.getConfig()
    store.set('config', { ...config, ...updatedConfig })
  }

  static setVolume(volume: number) {
    const normalized = Math.min(1, Math.max(0, volume))
    ConfigController.updateConfig({ volume: normalized })
  }

  static setSort(sort: SortTypes) {
    ConfigController.updateConfig({ sort })
  }
}
