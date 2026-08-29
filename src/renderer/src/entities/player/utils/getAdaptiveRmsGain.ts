export const getAdaptiveRmsGain = (
  buffer: AudioBuffer,
  { target = 0.88, percentile = 0.95, minGain = 1, maxGain = 12 } = {}
) => {
  const windowCount = 1000

  const windowSize = Math.max(1, Math.floor(buffer.length / windowCount))

  const rmsValues: number[] = []

  for (let windowStart = 0; windowStart < buffer.length; windowStart += windowSize) {
    const windowEnd = Math.min(buffer.length, windowStart + windowSize)

    // Нам не нужно анализировать тысячи samples
    // внутри каждого окна
    const stride = Math.max(1, Math.floor((windowEnd - windowStart) / 256))

    let sumSquares = 0
    let count = 0

    for (let i = windowStart; i < windowEnd; i += stride) {
      for (let channelIndex = 0; channelIndex < buffer.numberOfChannels; channelIndex++) {
        const channel = buffer.getChannelData(channelIndex)

        const value = channel[i]

        sumSquares += value * value
        count++
      }
    }

    if (count) {
      rmsValues.push(Math.sqrt(sumSquares / count))
    }
  }

  rmsValues.sort((a, b) => a - b)

  const index = Math.floor((rmsValues.length - 1) * percentile)

  const referenceRms = rmsValues[index] || 0.1

  const gain = target / referenceRms

  return Math.max(minGain, Math.min(maxGain, gain))
}
