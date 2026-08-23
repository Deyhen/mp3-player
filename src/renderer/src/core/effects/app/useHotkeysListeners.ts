import { useAppStore } from "@renderer/store"
import { selectPlayerActions } from "@renderer/store/player/selectors"
import { selectSessionActions, selectSessionLoading } from "@renderer/store/session"
import { useEffect } from "react"

export const useHotkeysListeners = () => {
  const { play, pause, toggleTrackPlay } = useAppStore(selectPlayerActions)
  const { playNextTrack, playPrevTrack } = useAppStore(selectSessionActions)
  const isSessionLoading = useAppStore(selectSessionLoading)

  useEffect(() => {
    if (isSessionLoading) return
    const handleKeydown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'MediaPlayPause':
          toggleTrackPlay()
          break
        case 'MediaStop':
          pause()
          break
        case 'MediaPlay':
          play()
          break
        case 'MediaTrackPrevious':
          playPrevTrack()
          break
        case 'MediaTrackNext':
          playNextTrack()
          break
      }
    }
    window.addEventListener('keydown', handleKeydown)
  }, [isSessionLoading])
}
