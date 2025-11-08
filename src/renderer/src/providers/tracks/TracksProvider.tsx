import { PropsWithChildren } from 'react'
import { TracksContext } from './TracksContext'
import { useTracksState } from './useTracksState'
import { WaveLoader } from '@renderer/shared/components'

export const TracksProvider = ({ children }: PropsWithChildren) => {
  const { isLoading, ...value } = useTracksState()

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <WaveLoader />
      </div>
    )
  }

  return <TracksContext.Provider value={value}>{children}</TracksContext.Provider>
}
