import { AppState } from '@renderer/store'

export const selectSessionPlaylistId = (state: AppState) => state.session.playlistId
export const selectSessionTrackId = (state: AppState) => state.session.trackId
export const selectSessionFocusedTracks = (state: AppState) => state.session.focusedTracks
export const selectSessionLoading = (state: AppState) => state.session.loading

export const selectSessionActions = (state: AppState) => state.sessionActions
