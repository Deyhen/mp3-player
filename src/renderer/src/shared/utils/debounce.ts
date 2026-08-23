export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait = 300
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastArgs: Parameters<T> | null = null
  let lastThis: any

  const debounced = function (this: any, ...args: Parameters<T>) {
    lastArgs = args
    lastThis = this
    if (timer) clearTimeout(timer)

    timer = setTimeout(() => {
      timer = undefined
      fn.apply(lastThis, lastArgs as Parameters<T>)
      lastArgs = null
      lastThis = undefined
    }, wait)
  } as T & { cancel: () => void; flush: () => ReturnType<T> | undefined }

  debounced.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = undefined
    lastArgs = null
    lastThis = undefined
  }

  debounced.flush = () => {
    if (!timer || !lastArgs) return undefined
    clearTimeout(timer)
    timer = undefined
    const res = fn.apply(lastThis, lastArgs as Parameters<T>)
    lastArgs = null
    lastThis = undefined
    return res
  }

  return debounced
}
