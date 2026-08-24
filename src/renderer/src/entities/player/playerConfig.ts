import Hover from 'wavesurfer.js/dist/plugins/hover.esm.js'

export const formWaveSurferOptions = (ref: HTMLDivElement) => ({
  container: ref,
  dragToSeek: true,
  cursorWidth: 0,
  waveColor: '#9c9c9c',
  progressColor: '#de8c33',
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
