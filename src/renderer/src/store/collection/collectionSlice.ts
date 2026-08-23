import { collectionService } from '@renderer/core/services/collection'
import { Playlists, Tracks } from 'src/types/core'
import { StateCreator } from 'zustand'
import { AppState, ImmerMiddleware } from '..'

export interface CollectionSlice {
  collection: {
    playlists: Playlists
    tracks: Tracks
    loading: boolean
    error?: unknown
  }
  collectionActions: {
    loadCollection: () => Promise<void>
    importTracksFromFolders: () => Promise<void>
    importTracksFromFiles: () => Promise<void>
    deleteTracks: (all: boolean) => Promise<void>
  }
}

export const createCollectionSlice: StateCreator<AppState, ImmerMiddleware, [], CollectionSlice> = (
  set,
  get
) => ({
  collection: {
    playlists: {
      byId: {},
      allIds: []
    },
    tracks: {
      byId: {},
      allIds: []
    },
    loading: false,
    error: undefined
  },
  collectionActions: {
    loadCollection: async () => {
      set((state) => {
        state.collection.loading = true
        state.collection.error = undefined
      })

      try {
        const { loadedPlaylists, loadedTracks } = await collectionService.loadCollection()

        set((state) => {
          state.collection.playlists = loadedPlaylists
          state.collection.tracks = loadedTracks
          state.collection.loading = false
          state.collection.error = undefined
        })
      } catch (error) {
        console.log('error', error)
        set((state) => {
          state.collection.error = error
          state.collection.loading = false
        })
      }
    },
    deleteTracks: async (all: boolean) => {
      const focusedTracks = get().session.focusedTracks
      const currentPlaylistId = get().session.playlistId

      collectionService.deleteTracks(focusedTracks, currentPlaylistId)

      await get().collectionActions.loadCollection()
    },
    importTracksFromFiles: async () => {
      collectionService.importTracksFromFiles()

      await get().collectionActions.loadCollection()
    },
    importTracksFromFolders: async () => {
      collectionService.importTracksFromFolders()

      await get().collectionActions.loadCollection()
    }
  }
})
