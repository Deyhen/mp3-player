import { PropsWithChildren } from 'react'
import { ApiContext } from './ApiContext'
import { useApiState } from './useApiState'

export const ApiProvider = ({ children }: PropsWithChildren) => {
  const value = useApiState()
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>
}
