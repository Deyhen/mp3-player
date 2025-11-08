import { ConfigType, SortTypes } from 'src/types/core'
import { BaseService } from '../baseService'
import { ConfigServiceIE } from '@renderer/api/types/api'

export class ConfigService extends BaseService implements ConfigServiceIE {
  async getConfig(): Promise<ConfigType> {
    return await this.bridge.config.getConfig()
  }

  async setVolume(volume: number) {
    await this.bridge.config.setVolume(volume)
  }
  async setSort(sort: SortTypes) {
    await this.bridge.config.setSort(sort)
  }
}
