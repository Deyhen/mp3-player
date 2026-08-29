import { collectionService } from '@renderer/core/services/collection'
import { useAppStore } from '@renderer/store'
import { selectCollectionActions } from '@renderer/store/collection'
import { useEffect } from 'react'
import { PlayerController } from '../player'

export const useTracksProcessingInit = () => {
  const { loadTrack } = useAppStore(selectCollectionActions)
  useEffect(() => {
    const listener = () =>
      collectionService.listenTaskProcessing(async (args) => {
        if (args.status === 'failed') return // TODO add error handling
        await loadTrack(args.trackId)

        PlayerController.instance().updateWaveform(args.trackId)
      })
    const unsubscribeTaskProcessing = listener()

    return () => {
      unsubscribeTaskProcessing()
    }
  }, [loadTrack])
}
