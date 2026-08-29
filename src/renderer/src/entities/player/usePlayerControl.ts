import { useAppStore } from '@renderer/store'
import { selectSessionActions, selectSessionLoading } from '@renderer/store/session'
import { useEffect, useRef } from 'react'
import { PlayerController } from './controller'

export const usePlayerControl = (): React.RefObject<HTMLDivElement | null> => {
  const isSessionLoading = useAppStore(selectSessionLoading)
  const { saveSession } = useAppStore(selectSessionActions)

  const waveformRef = useRef<HTMLDivElement | null>(null)
  const wsServiceRef = useRef<PlayerController | null>(null)

  useEffect(() => {
    if (!waveformRef.current || isSessionLoading) return

    wsServiceRef.current = PlayerController.instance()
    wsServiceRef.current.init(waveformRef.current)

    window.addEventListener('beforeunload', saveSession)

    return () => {
      window.removeEventListener('beforeunload', saveSession)
      wsServiceRef.current?.destroy()
    }
  }, [isSessionLoading, saveSession])

  return waveformRef
}
