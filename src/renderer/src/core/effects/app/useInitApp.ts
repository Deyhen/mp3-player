import { useEffect } from 'react'
import { useAppStore } from '../../../store'
import { selectCollectionActions } from '../../../store/collection'
import { selectConfigActions } from '../../../store/config'
import { selectSessionActions } from '../../../store/session'
import { useHotkeysListeners } from './useHotkeysListeners'

export const useInitApp = () => {
  const { loadConfig } = useAppStore(selectConfigActions)
  const { loadCollection } = useAppStore(selectCollectionActions)
  const { loadSession } = useAppStore(selectSessionActions)

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadConfig(), loadCollection()])
      await loadSession()
    }
    init()
  }, [loadCollection, loadConfig, loadSession])

  useHotkeysListeners()
}
