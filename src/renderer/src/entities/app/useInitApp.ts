import { useEffect } from 'react'
import { useAppStore } from '../../store'
import { selectCollectionActions } from '../../store/collection'
import { selectConfigActions } from '../../store/config'
import { selectSessionActions } from '../../store/session'
import { useTracksProcessingInit } from '../tracks/useTracksProcessingInit'
import { useHotkeysListeners } from './useHotkeysListeners'

export const useInitApp = () => {
  const { loadConfig } = useAppStore(selectConfigActions)
  const { loadCollection } = useAppStore(selectCollectionActions)
  const { initSession } = useAppStore(selectSessionActions)
  useTracksProcessingInit()

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadConfig(), loadCollection()])
      await initSession()
    }
    init()
  }, [loadCollection, loadConfig, initSession])

  useHotkeysListeners()
}
