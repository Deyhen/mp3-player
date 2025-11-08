import { PropsWithChildren } from 'react'
import { PlaylistsContext } from './PlaylistsContext'
import { usePlaylistsState } from './usePlaylistsState'
import { WaveLoader } from '@renderer/shared/components'

export const PlaylistsProvider = ({ children }: PropsWithChildren) => {
  const { isLoading, ...values } = usePlaylistsState()

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <WaveLoader />
      </div>
    )
  }

  return <PlaylistsContext.Provider value={values}>{children}</PlaylistsContext.Provider>
}
