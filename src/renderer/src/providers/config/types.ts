import { SortTypes } from 'src/types/global'

export interface ConfigContextValue {
  sort: SortTypes
  volume: number
  searchFilter: string
  handleSetSearchFilter: (arg: string) => void
  changeVolume: (volume: number) => void
  changeSort: (sort: SortTypes) => void
}
