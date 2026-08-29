import { WaveSurferOptions } from 'wavesurfer.js'
import Hover from 'wavesurfer.js/dist/plugins/hover.esm.js'

export const formWaveSurferOptions = (ref: HTMLDivElement): WaveSurferOptions => ({
  container: ref,
  normalize: true,
  dragToSeek: true,
  cursorWidth: 0,
  waveColor: '#9c9c9c',
  progressColor: '#de8c33',
  peaks: [[0, 0, 0]],
  height: 40,
  barWidth: 2,
  barRadius: 2,
  barHeight: 0.8,
  barGap: 1,
  plugins: [
    Hover.create({
      lineColor: '#fff',
      lineWidth: 2,
      labelBackground: '#555',
      labelColor: '#fff',
      labelSize: '11px'
    })
  ]
})
