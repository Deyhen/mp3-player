import { collectionService } from '@renderer/core/services/collection'
import { Playlist, Playlists, Track, Tracks } from 'src/types/core'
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
    loadTrack: (trackId: Track['id']) => Promise<Track>
    loadPlaylist: (playlistId: Playlist['id']) => Promise<Playlist>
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

        await get().sessionActions.loadSession()
      } catch (error) {
        console.error('error', error)
        set((state) => {
          state.collection.error = error
          state.collection.loading = false
        })
      }
    },
    deleteTracks: async (all: boolean) => {
      const currentPlaylistId = get().session.playlistId
      const tracksToDelete = all
        ? get().collection.playlists.byId[currentPlaylistId].trackIds
        : get().session.focusedTracks

      collectionService.deleteTracks(tracksToDelete, currentPlaylistId)

      await get().collectionActions.loadCollection()

      if (!get().collection.playlists.byId[currentPlaylistId].trackIds.length) {
        set((state) => {
          state.session.trackId = ''
        })
      }
    },
    importTracksFromFiles: async () => {
      await collectionService.importTracksFromFiles()
      await get().collectionActions.loadCollection()
    },
    importTracksFromFolders: async () => {
      await collectionService.importTracksFromFolders()
      await get().collectionActions.loadCollection()
    },
    loadTrack: async (trackId) => {
      const track = await collectionService.loadTrack(trackId)
      set((state) => {
        state.collection.tracks.byId[trackId] = track
      })
      return track
    },
    loadPlaylist: async (playlistId) => {
      const playlist = await collectionService.loadPlaylist(playlistId)
      set((state) => {
        state.collection.playlists.byId[playlistId] = playlist
      })
      return playlist
    }
  }
})
