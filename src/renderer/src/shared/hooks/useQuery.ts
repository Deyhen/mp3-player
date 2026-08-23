import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseQueryReturnType<T> {
  data?: T
  error?: unknown
  isLoading: boolean
  reload: () => Promise<void>
  choices: <R>({
    loading,
    fulfilled,
    rejected
  }: {
    loading?: () => R
    fulfilled?: (value: T) => R
    rejected?: (error: unknown) => R
  }) => R | undefined
}

export interface UseQueryOptions<T> {
  onSuccess?: (data: T) => void
  cache?: { key?: string; revalidate?: boolean }
  initialValue?: T
  skip?: boolean
}

export function useQuery<Args extends readonly unknown[], T>(
  args: Args,
  requestFunc: (...args: Args) => Promise<T>,
  { onSuccess, cache, initialValue, skip = false }: UseQueryOptions<T> = {}
): UseQueryReturnType<T> {
  const [data, setData] = useState<T | undefined>(initialValue)
  const [error, setError] = useState<unknown | undefined>()
  const [isLoading, setIsLoading] = useState(false)

  const hasCachedData = useRef(!!data)
  const previousArgs = useRef<Args>(args)
  const shouldRevalidate = !!cache?.revalidate

  const request = useCallback(
    async (...args: Args) => {
      setIsLoading(true)

      try {
        const result = await requestFunc(...args)
        if (onSuccess) {
          onSuccess(result)
        } else {
          setData(result)
        }

        hasCachedData.current = true
      } catch (error) {
        console.log(error)
        setError(error)
      } finally {
        setIsLoading(false)
      }
    },
    [requestFunc, setData, setError, setIsLoading, onSuccess]
  )

  useEffect(() => {
    if (!skip) {
      request(...args)
    }

    previousArgs.current = args
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, shouldRevalidate, skip, ...args])

  const reload = useCallback(async () => {
    if (!skip) {
      await request(...args)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, skip, ...args])

  const choices = <R>({
    loading,
    fulfilled,
    rejected
  }: {
    loading?: () => R
    fulfilled?: (value: T, isLoading: boolean) => R
    rejected?: (error: unknown) => R
  }): R | undefined => {
    if (fulfilled && data) {
      return fulfilled(data, isLoading)
    }

    if (loading && isLoading) {
      return loading()
    }

    if (rejected && error) {
      return rejected(error)
    }

    return undefined
  }

  return { isLoading, data, error, choices, reload }
}
