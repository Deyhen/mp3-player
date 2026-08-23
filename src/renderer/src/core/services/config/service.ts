import { Api } from "@renderer/core/api";
import { debounce } from "@renderer/shared/utils/debounce";
import { SortTypes } from "src/types/core";
import { ConfigServiceIE } from "./types";

class ConfigService implements ConfigServiceIE {
  private api: Api

  private static _instance: ConfigService | null = null
  static instance() {
    if (!this._instance) this._instance = new ConfigService()
    return this._instance
  }

  constructor() {
    this.api = Api.instance()
  }

  private saveVolumeDebounced = debounce((volume: number) => {
    return this.api.getConfigService().setVolume(volume)
  }, 400)

  setVolume(volume: number) {
    this.saveVolumeDebounced(volume)
  }

  setSort(sort: SortTypes) {
    this.api.getConfigService().setSort(sort)
  }

  async loadConfig() {
    try {
      return await this.api.getConfigService().getConfig()
    } catch (error) {
      throw new Error('load config error')
    }
  }
}

export const configService = ConfigService.instance()
