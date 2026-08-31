import { NORMALIZATION_TARGET } from './constants'

type WaveFormProperties = {
  min: number
  max: number
  p95: number
  median: number
}

export function normalizeRms(float32Rms: Float32Array): Float32Array {
  const properties = analyzeRms(float32Rms)
  if (properties.p95 === 0) return float32Rms
  const gain = NORMALIZATION_TARGET / properties.p95

  const normalizedRms = float32Rms.map((n) => {
    return Math.min(1, n * gain)
  })

  return normalizedRms
}

function analyzeRms(float32Rms: Float32Array): WaveFormProperties {
  const rms = float32Rms

  if (float32Rms.length > 0) {
    const sortedRms = Array.from(rms).sort((a, b) => a - b)
    const min = sortedRms[0]
    const max = sortedRms[sortedRms.length - 1]
    const median =
      sortedRms.length % 2
        ? sortedRms[Math.floor(sortedRms.length / 2)]
        : (sortedRms[sortedRms.length / 2] + sortedRms[sortedRms.length / 2 - 1]) / 2
    const p95 = sortedRms[Math.floor(sortedRms.length * 0.95)]

    return {
      min,
      max,
      median,
      p95
    }
  }

  return {
    min: 0,
    max: 0,
    median: 0,
    p95: 0
  }
}
