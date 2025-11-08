export function createLRU(max = 20) {
  const m = new Map<string, string>()
  return {
    get: (k: string) => m.get(k),
    set: (k: string, v: string) => {
      if (m.has(k)) m.delete(k)
      else if (m.size >= max) m.delete(m.keys().next().value as string)
      m.set(k, v)
    }
  }
}
