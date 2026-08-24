import { useAppStore } from '@renderer/store'
import { useShallow } from 'zustand/react/shallow'

export const useTrackControlsView = () =>
  useAppStore(
    useShallow((state) => {
      const { trackId, playlistId, loading } = state.session
      const { tracks, playlists } = state.collection
      const { timePosition, isPlaying } = state.player
      const { muted, volume } = state.config
      const isPlayerLoading = state.player.loading

      const currentTrack = tracks.byId[trackId]
      const currentPlaylist = playlists.byId[playlistId]

      return {
        currentTrack,
        currentPlaylist,
        timePosition: timePosition,
        volume,
        isPlaying: isPlaying,
        isPlayerLoading,
        isMuted: muted,
        isSessionLoading: loading
      }
    })
  )

export const useTrackControlsActions = () =>
  useAppStore(
    useShallow((state) => ({
      playNextTrack: state.sessionActions.playNextTrack,
      playPrevTrack: state.sessionActions.playPrevTrack,
      saveSession: state.sessionActions.saveSession,
      setCurrentTime: state.playerActions.setCurrentTime,
      toggleTrackPlay: state.playerActions.toggleTrackPlay,
      setVolume: state.configActions.setVolume,
      setMuted: state.configActions.setMuted
    }))
  )
