import { PropsWithChildren } from 'react'
import { ConfigContext } from './ConfigContext'
import { useConfigState } from './useConfigState'
import { WaveLoader } from '@renderer/shared/components'

export const ConfigProvider = ({ children }: PropsWithChildren) => {
  const { isLoading, ...values } = useConfigState()

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <WaveLoader />
      </div>
    )
  }

  return <ConfigContext.Provider value={values}>{children}</ConfigContext.Provider>
}
