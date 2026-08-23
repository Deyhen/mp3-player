import { Session } from "src/types/core";
import { StateCreator } from "zustand";
import { AppState, ImmerMiddleware } from "..";

export interface PlayerSlice {
  player: {
    timePosition: number,
    isPlaying: boolean
    loading: boolean
    seekTo: { position: number, _nonce: number }
  },
  playerActions: {
    seek: (position: number) => void
    setPlayerLoading: (loading: boolean) => void
    setCurrentTime: (time: Session['trackState']['timePosition']) => void
    toggleTrackPlay: VoidFunction
    play: VoidFunction
    pause: VoidFunction
  }
}

export const createPlayerSlice: StateCreator<
  AppState,
  ImmerMiddleware,
  [],
  PlayerSlice
> = (set, get) => ({
  player: {
    timePosition: 0,
    isPlaying: false,
    loading: false,
    seekTo: { position: 0, _nonce: 0 }
  },
  playerActions: {
    toggleTrackPlay: () => {
      set((state) => {
        state.player.isPlaying = !get().player.isPlaying
      })
    },
    setCurrentTime: (time) => {
      set((state) => {
        state.player.timePosition = time
      })
    },
    setPlayerLoading: (loading) => {
      set((state) => {
        state.player.loading = loading
      })
    },

    seek: (position) => {
      set((state) => {
        state.player.seekTo = { position, _nonce: state.player.seekTo._nonce + 1 }
      })
    },

    play: () => {
      set((state) => {
        state.player.isPlaying = true
      })
    },
    pause: () => {
      set((state) => {
        state.player.isPlaying = false
      })
    },
  }
})
