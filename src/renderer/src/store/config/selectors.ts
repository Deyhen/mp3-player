import { AppState } from '..'

export const selectVolume = (state: AppState) => state.config.volume
export const selectSort = (state: AppState) => state.config.sort
export const selectSearchFilter = (state: AppState) => state.config.searchFilter
export const selectConfigLoading = (state: AppState) => state.config.loading

export const selectConfigActions = (state: AppState) => state.configActions
