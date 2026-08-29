type ChannelData = Array<Float32Array | number[]>

type RmsRendererOptions = {
  barWidth?: number
  barGap?: number
  barRadius?: number
  minBarHeight?: number
  gamma?: number
  gain?: number
}

export const createRmsRenderer = ({
  barWidth = 3,
  barGap = 2,
  barRadius = 2,
  minBarHeight = 2,

  // Чем больше — тем сильнее визуальная разница
  // между тихими и громкими местами
  gamma = 1.35,

  // Подбирается автоматически для каждой песни
  gain = 1
}: RmsRendererOptions = {}) => {
  return (channels: ChannelData, ctx: CanvasRenderingContext2D) => {
    const { canvas } = ctx
    const { width, height } = canvas

    if (!channels.length || !channels[0]?.length) {
      return
    }

    const cssWidth = canvas.clientWidth || Number.parseFloat(canvas.style.width) || width

    const pixelRatio = width / cssWidth

    const barWidthPx = barWidth * pixelRatio
    const barGapPx = barGap * pixelRatio
    const barStep = barWidthPx + barGapPx

    const minBarHeightPx = minBarHeight * pixelRatio
    const radiusPx = barRadius * pixelRatio

    const barCount = Math.max(1, Math.floor(width / barStep))

    const sampleCount = channels[0].length
    const samplesPerBar = sampleCount / barCount

    const maxBarHeight = height * 0.92

    ctx.beginPath()

    for (let bar = 0; bar < barCount; bar++) {
      const from = Math.floor(bar * samplesPerBar)

      const to = Math.min(sampleCount, Math.ceil((bar + 1) * samplesPerBar))

      /*
       * Не обязательно проверять каждый sample.
       * Для визуализации ~256 на bar более чем достаточно.
       */
      const stride = Math.max(1, Math.floor((to - from) / 256))

      let sumSquares = 0
      let count = 0

      for (let i = from; i < to; i += stride) {
        for (const channel of channels) {
          const value = channel[i] ?? 0

          sumSquares += value * value
          count++
        }
      }

      const rms = count > 0 ? Math.sqrt(sumSquares / count) : 0

      // Автоматически усиленная амплитуда
      const normalized = Math.min(1, rms * gain)

      // Увеличиваем визуальный dynamic range
      const shaped = Math.pow(normalized, gamma)

      const barHeightPx = Math.max(minBarHeightPx, shaped * maxBarHeight)

      const x = bar * barStep

      const y = height / 2 - barHeightPx / 2

      const radius = Math.min(radiusPx, barWidthPx / 2, barHeightPx / 2)

      if ('roundRect' in ctx) {
        ctx.roundRect(x, y, barWidthPx, barHeightPx, radius)
      } else {
        ctx.rect(x, y, barWidthPx, barHeightPx)
      }
    }

    ctx.fill()
  }
}
