import { AppState } from '..'

export const selectPlaylists = (state: AppState) => state.collection.playlists
export const selectTracks = (state: AppState) => state.collection.tracks
export const selectCollectionLoading = (state: AppState) => state.collection.loading

export const selectCollectionActions = (state: AppState) => state.collectionActions
