import { configService } from '@renderer/core/services/config'
import { SortTypes } from 'src/types/core'
import { StateCreator } from 'zustand'
import { AppState, ImmerMiddleware } from '..'

export interface ConfigSlice {
  config: {
    volume: number
    sort: SortTypes
    searchFilter: string
    playmode: 'track' | 'playlist' | 'default'
    muted: boolean
    loading: boolean
    error?: unknown
  }
  configActions: {
    setVolume: (volume: number) => void
    setSort: (sort: SortTypes) => void
    setSearchFilter: (filter: string) => void
    loadConfig: () => Promise<void>
    setMuted: VoidFunction
  }
}
export const createConfigSlice: StateCreator<
  AppState,
  ImmerMiddleware,
  [],
  ConfigSlice
> = (set, get) => ({
  config: {
    volume: 0.5,
    sort: 'default',
    searchFilter: '',
    playmode: 'default',
    muted: false,
    loading: false,
    error: undefined
  },

  configActions: {
    setMuted: () => {
      set((state) => {
        state.config.muted = !get().config.muted
      })
    },


    setVolume: (volume) => {
      set((state) => {
        state.config.volume = volume
      })
      configService.setVolume(volume)
    },

    setSort: (sort) => {
      set((state) => {
        state.config.sort = sort
      })
      configService.setSort(sort)
    },

    setSearchFilter: (searchFilter) => {
      set((state) => {
        state.config.searchFilter = searchFilter
      })
    },

    loadConfig: async () => {
      set((state) => {
        state.config.loading = true
        state.config.error = undefined
      })

      try {
        const config = await configService.loadConfig()
        set((state) => {
          state.config.volume = config.volume
          state.config.sort = config.sort
          state.config.loading = false
        })
      } catch (error) {
        console.log('error', error)
        set((state) => {
          state.config.loading = false
          state.config.error = error
        })
      }
    }
  }
})
