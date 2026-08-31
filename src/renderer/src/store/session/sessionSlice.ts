import { sessionService } from '@renderer/core/services/session'
import { Session } from 'src/types/core'
import { StateCreator } from 'zustand'
import { AppState, ImmerMiddleware } from '..'

export interface SessionSlice {
  session: {
    focusedTracks: Session['trackState']['trackId'][]
    playlistId: Session['playlistId']
    trackId: Session['trackState']['trackId']
    loading: boolean
    error?: unknown
  }
  sessionActions: {
    initSession: () => Promise<void>
    loadSession: () => Promise<void>
    playNextTrack: () => Promise<void>
    playPrevTrack: () => Promise<void>
    saveSession: VoidFunction
    selectTrack: (id: Session['trackState']['trackId']) => void
    toggleFocusTrack: (id: Session['trackState']['trackId']) => void
  }
}

export const createSessionSlice: StateCreator<AppState, ImmerMiddleware, [], SessionSlice> = (
  set,
  get
) => ({
  session: {
    focusedTracks: [], // TODO rename to selectedTracks, в рамках пересмотра механики селекта можно избавится от этих данных в сторе
    playlistId: '',
    trackId: '',
    loading: true,
    error: undefined
  },

  sessionActions: {
    saveSession: () => {
      const playlistId = get().session.playlistId
      const trackState = {
        trackId: get().session.trackId,
        timePosition: get().player.timePosition
      }
      sessionService.saveSession({
        playlistId,
        trackState
      })
    },
    initSession: async () => {
      set((state) => {
        state.session.loading = true
        state.session.error = undefined
      })

      try {
        const loadedSession = await sessionService.initSession()

        set((state) => {
          state.session.playlistId = loadedSession.playlistId
          state.session.trackId = loadedSession.trackState.trackId
          state.session.loading = false
          state.player.timePosition = loadedSession.trackState.timePosition
        })
      } catch (error) {
        console.error('error', error)
        set((state) => {
          state.session.error = error
          state.session.loading = false
        })
      }
    },
    loadSession: async () => {
      const loadedSession = await sessionService.loadSession()

      set((state) => {
        state.session.playlistId = loadedSession.playlistId
        state.session.trackId = loadedSession.trackState.trackId
        state.player.timePosition = loadedSession.trackState.timePosition
      })
    },

    playNextTrack: async () => {
      const playlists = get().collection.playlists
      const currentPlaylistId = get().session.playlistId
      const currentTrackId = get().session.trackId
      const playMode = get().config.playmode
      const seekTo = get().playerActions.seek

      if (!currentPlaylistId || !currentTrackId) {
        await get().sessionActions.loadSession()
        return
      }

      const { targetPlaylistId, targetTrackId } = sessionService.playNextTrack({
        playlists,
        currentPlaylistId,
        currentTrackId,
        playMode
      })

      const needUpdatePlaylist = targetPlaylistId !== currentPlaylistId

      seekTo(0)
      set((state) => {
        if (needUpdatePlaylist) {
          state.session.playlistId = targetPlaylistId
        }
        state.session.trackId = targetTrackId
        state.player.timePosition = 0
      })
    },

    playPrevTrack: async () => {
      const playlists = get().collection.playlists
      const tracks = get().collection.tracks
      const currentPlaylistId = get().session.playlistId
      const currentTrackId = get().session.trackId
      const timePosition = get().player.timePosition
      const playMode = get().config.playmode
      const seekTo = get().playerActions.seek

      if (!currentPlaylistId || !currentTrackId) {
        await get().sessionActions.loadSession()
        return
      }

      const currentTrackState = {
        timePosition,
        trackId: currentTrackId
      }

      const { targetPlaylistId, targetTrackId } = sessionService.playPrevTrack({
        playlists,
        tracks,
        currentPlaylistId,
        currentTrackState,
        playMode
      })

      const needUpdatePlaylist = targetPlaylistId !== currentPlaylistId
      const needUpdateTrack = targetTrackId !== currentTrackId

      seekTo(0)
      set((state) => {
        if (needUpdatePlaylist) {
          state.session.playlistId = targetPlaylistId
        }
        if (needUpdateTrack) {
          state.session.trackId = targetTrackId
        }
      })
    },
    selectTrack: (id: Session['trackState']['trackId']) => {
      const seekTo = get().playerActions.seek
      seekTo(0)

      set((state) => {
        state.session.trackId = id
      })

      sessionService.selectTrack(id)
    },
    toggleFocusTrack: (id: Session['trackState']['trackId']) => {
      const focusedTracks = get().session.focusedTracks
      const isAlreadyFocused = focusedTracks.includes(id)

      const updated = isAlreadyFocused
        ? focusedTracks.filter((t) => t !== id)
        : [...focusedTracks, id]

      set((state) => {
        state.session.focusedTracks = updated
      })
    }
  }
})
