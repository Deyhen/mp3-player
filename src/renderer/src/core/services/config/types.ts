import { ConfigType, SortTypes } from "src/types/core"

export interface ConfigServiceIE {
  setVolume: (volume: number) => void
  setSort: (sort: SortTypes) => void
  loadConfig: () => Promise<ConfigType>
}
