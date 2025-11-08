import { ConfigType, SortTypes } from 'src/types/global'

import { useApi } from '../api'
import { useQuery } from '@renderer/shared/hooks'
import { useCallback, useState } from 'react'
import { ConfigContextValue } from './types'

export const useConfigState = (): ConfigContextValue & { isLoading: boolean } => {
  const [volume, setVolume] = useState(0.5)
  const [sort, setSort] = useState<SortTypes>('default')
  const [searchFilter, setSearchFilter] = useState('')

  const api = useApi()

  const handleOnSuccess = useCallback((config: ConfigType) => {
    setVolume(config.volume)
    setSort(config.sort)
  }, [])

  const changeVolume = useCallback(
    (volume: number) => {
      api.setVolume(volume)
      setVolume(volume)
    },
    [api]
  )

  const changeSort = useCallback(
    (sort: SortTypes) => {
      api.setSort(sort)
      setSort(sort)
    },
    [api]
  )

  const handleSetSearchFilter = (search: string) => {
    setSearchFilter(search)
  }

  const { isLoading } = useQuery([], api.getConfig, { onSuccess: handleOnSuccess })

  return {
    sort,
    volume,
    isLoading,
    searchFilter,
    handleSetSearchFilter,
    changeVolume,
    changeSort
  }
}
