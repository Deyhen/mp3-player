import { Api } from '@renderer/core/api'
import { useAppStore } from '@renderer/store'
import WaveSurfer from 'wavesurfer.js'
import { formWaveSurferOptions } from './playerConfig'

export class PlayerController {
  private api: Api
  private ws: WaveSurfer | null = null
  private lastObjectUrl: string | null = null
  private unsubscribers: Array<() => void> = []
  private rafTimePositionValue = -1
  private wasInit = false
  private initTimePosition = 0
  private onTimePositionChange: (time: number) => void
  private onTrackEndHandle: () => Promise<void>
  private setLoading: (loading: boolean) => void

  private static _instance: PlayerController | null = null

  static instance() {
    if (!PlayerController._instance) {
      PlayerController._instance = new PlayerController()
    }
    return PlayerController._instance
  }

  constructor() {
    const state = useAppStore.getState()

    this.initTimePosition = state.player.timePosition
    this.onTimePositionChange = state.playerActions.setCurrentTime
    this.onTrackEndHandle = state.sessionActions.playNextTrack
    this.setLoading = state.playerActions.setPlayerLoading
    this.api = Api.instance()
  }

  init(container: HTMLDivElement) {
    const options = formWaveSurferOptions(container)
    this.ws = WaveSurfer.create({ ...options, autoplay: false })

    const state = useAppStore.getState()
    const trackId = state.session.trackId
    const path = state.collection.tracks.byId[trackId]?.path
    if (path) this.loadTrack(path, trackId)

    this.ws?.on('ready', this.onReady)
    this.ws?.on('interaction', this.onInteraction)
    this.ws?.on('load', this.onLoad)
    this.ws?.on('audioprocess', this.onAudioprocess)
    this.ws?.on('finish', this.onTrackEnd)

    this.subscribe()
  }

  async loadTrack(path: string, trackId: string) {
    if (!path || !this.ws) return

    this.setLoading(true)

    const audioBuffer = await this.api.getFileManagerService().loadAudioFile(path)
    const blob = new Blob([audioBuffer], { type: 'audio/mpeg' })
    const url = URL.createObjectURL(blob)

    if (this.lastObjectUrl) URL.revokeObjectURL(this.lastObjectUrl)
    this.lastObjectUrl = url

    const state = useAppStore.getState()
    const track = state.collection.tracks.byId[trackId]

    if (
      track.waveformMetadata.waveformStatus !== 'ready' ||
      !track.waveformMetadata?.waveformPath
    ) {
      const fakePeaks = new Float32Array(track.waveformMetadata.waveformPointsCount).fill(0)
      await this.ws.load(url, [fakePeaks], track.duration)
      return
    }

    const waveformJson = await this.api
      .getFileManagerService()
      .loadJson(track.waveformMetadata.waveformPath)
    const waveform = JSON.parse(waveformJson) as { rms: number[] } //TODO type this
    const shaped = waveform.rms.map((value) => Math.pow(value, 2)) //TODO make util with constant

    await this.ws.load(url, [shaped], track.duration)
  }

  private subscribe() {
    this.unsubscribers.push(
      useAppStore.subscribe(
        (state) => state.config.volume,
        (volume) => this.ws?.setVolume(volume)
      )
    )

    this.unsubscribers.push(
      useAppStore.subscribe(
        (state) => state.config.muted,
        (muted) => this.ws?.setMuted(muted)
      )
    )
    this.unsubscribers.push(
      useAppStore.subscribe(
        (state) => state.player.isPlaying,
        (isPlaying) => (isPlaying ? this.ws?.play() : this.ws?.pause())
      )
    )
    this.unsubscribers.push(
      useAppStore.subscribe(
        (state) => state.player.seekTo._nonce,
        () => {
          const { position } = useAppStore.getState().player.seekTo
          this.ws?.setTime(position)
        }
      )
    )
    this.unsubscribers.push(
      useAppStore.subscribe(
        (s) => s.session.trackId,
        (trackId) => {
          if (!trackId) return
          const { byId } = useAppStore.getState().collection.tracks
          this.loadTrack(byId[trackId].path, trackId)
        }
      )
    )
  }
  private onReady = () => {
    if (!this.ws) return

    if (!this.wasInit) {
      this.ws.setTime(this.initTimePosition)
    }
    this.wasInit = true
    this.setLoading(false)

    const { isPlaying } = useAppStore.getState().player
    if (isPlaying) {
      this.ws.play()
    }

    this.ws?.setOptions({})
  }

  private onLoad = () => {
    this.setLoading(true)
  }

  private onInteraction = (newTime: number) => {
    this.onTimePositionChange(newTime)
  }

  private onAudioprocess = (time: number) => {
    const whole = Math.trunc(time)
    if (whole === this.rafTimePositionValue) return

    this.rafTimePositionValue = whole
    this.onTimePositionChange(time)
  }

  private onTrackEnd = () => {
    this.onTrackEndHandle()
  }

  updateWaveform = async (trackId: string) => {
    const state = useAppStore.getState()
    const currentTrack = state.session.trackId
    const trackWaveformPath = state.collection.tracks.byId[trackId].waveformMetadata.waveformPath
    console.log('work', trackWaveformPath)
    if (!trackWaveformPath || currentTrack !== trackId) return

    const waveformJson = await this.api.getFileManagerService().loadJson(trackWaveformPath)
    const waveform = JSON.parse(waveformJson) as { rms: number[] } //TODO type this

    const shaped = waveform.rms.map((value) => Math.pow(value, 2))

    const buffer = this.ws?.getDecodedData()

    const channel = buffer?.getChannelData(0)
    channel?.fill(0)
    channel?.set(shaped.slice(0, channel.length))
    this.ws?.setOptions({})
  }

  destroy() {
    if (this.lastObjectUrl) URL.revokeObjectURL(this.lastObjectUrl)
    this.lastObjectUrl = null
    this.unsubscribers.forEach((u) => u())
    this.unsubscribers = []
    this.ws?.destroy()
    this.ws = null
  }
}
