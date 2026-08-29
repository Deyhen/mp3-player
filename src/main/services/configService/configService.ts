import { ConfigType, SortTypes } from '../../../types/core'
import store from '../../store'

export function getConfig(): ConfigType {
  return store.get('config')
}

export function setVolume(volume: number) {
  const oldConfig = getConfig()
  const normalized = Math.min(1, Math.max(0, volume))
  store.set('config', { ...oldConfig, volume: normalized })
}

export function setSort(sort: SortTypes) {
  const oldConfig = getConfig()
  store.set('config', { ...oldConfig, sort })
}
