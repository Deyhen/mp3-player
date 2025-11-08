import { createContext } from 'react'
import { ConfigContextValue } from './types'

export const ConfigContext = createContext<ConfigContextValue>({
  volume: 0.5,
  sort: 'default',
  searchFilter: '',
  handleSetSearchFilter: () => undefined,
  changeSort: () => undefined,
  changeVolume: () => undefined
})
