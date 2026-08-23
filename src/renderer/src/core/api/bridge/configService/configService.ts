import { ConfigServiceIE } from '@renderer/core/api/types/api'
import { ConfigType, SortTypes } from 'src/types/core'
import { BaseService } from '../baseService'

export class ConfigService extends BaseService implements ConfigServiceIE {
  getConfig = async (): Promise<ConfigType> => {
    return await this.bridge.config.getConfig()
  }

  setVolume = async (volume: number) => {
    await this.bridge.config.setVolume(volume)
  }
  setSort = async (sort: SortTypes) => {
    await this.bridge.config.setSort(sort)
  }
}
