import { useEffect, useRef, useState } from 'react'

import { clsx } from 'clsx'

import WaveSurfer from 'wavesurfer.js'
import Hover from 'wavesurfer.js/dist/plugins/hover.esm.js'

import NextIcon from '@renderer/shared/svg-icons/icons/NextIcon'
import PlayIcon from '@renderer/shared/svg-icons/icons/PlayIcon'
import PrevIcon from '@renderer/shared/svg-icons/icons/PrevIcon'

import MuteIcon from '@renderer/shared/svg-icons/icons/MuteIcon'
import VolumeLowIcon from '@renderer/shared/svg-icons/icons/VolumeLowIcon'
import VolumeIcon from '@renderer/shared/svg-icons/icons/VolumeIcon'
import VolumeFullIcon from '@renderer/shared/svg-icons/icons/VolumeFullIcon'
import PauseIcon from '@renderer/shared/svg-icons/icons/PauseIcon'
import { WaveLoader } from '@renderer/shared/components'
import { useTracks } from '@renderer/providers/tracks'
import EmptyFolderIcon from '@renderer/shared/svg-icons/icons/EmptyFolderIcon'
import { useConfig } from '@renderer/providers/config'
import { formatTime } from '@renderer/shared/utils'
import { usePlaylists } from '@renderer/providers/playlists'
import { useApi } from '@renderer/providers/api'

const formWaveSurferOptions = (ref: HTMLDivElement) => ({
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

export const TrackControls = () => {
  const { currentTrack, defaultTrackTime, playNext, playPrev } = useTracks()
  const { currentPlaylist } = usePlaylists()
  const { volume, changeVolume } = useConfig()
  const api = useApi()

  const waveformRef = useRef<HTMLDivElement | null>(null)
  const wavesurfer = useRef<WaveSurfer | null>(null)
  const hasInitialized = useRef(false)
  const rafRef = useRef<number>(0)

  const [isLoading, setIsLoading] = useState(true)
  const [muted, setMuted] = useState(false)
  const [duration, setDuration] = useState(0)
  const [audioFileName, setAudioFileName] = useState('')
  const [isPlaying, setIsPlaying] = useState(wavesurfer.current?.isPlaying())
  const [currentTime, setCurrentTime] = useState(defaultTrackTime)

  useEffect(() => {
    if (!waveformRef.current) return

    const autoplay = hasInitialized.current
    const options = formWaveSurferOptions(waveformRef.current)
    wavesurfer.current = WaveSurfer.create({ ...options, autoplay })

    wavesurfer.current?.setVolume(volume)

    const handleOnLoad = () => setIsLoading(true)

    const handleOnReady = () => {
      if (!wavesurfer.current) return
      setDuration(wavesurfer.current.getDuration())
      setCurrentTime(defaultTrackTime)
      setAudioFileName(currentTrack?.title || '')

      if (!hasInitialized.current) {
        wavesurfer.current.setTime(defaultTrackTime)
      }
      hasInitialized.current = true
    }

    const handleOnRedrawCompleted = () => setIsLoading(false)

    const handleSetNewTime = (newTime: number) => setCurrentTime(newTime)

    const handleAudioprocess = (t: number) => {
      const sec = t
      const wholeSec = Math.floor(t)

      if (Math.floor(t) === rafRef.current) return
      rafRef.current = wholeSec
      setCurrentTime(sec)
    }

    const loadTrack = async () => {
      if (!currentTrack?.path) return

      setIsLoading(true)

      const audioBuffer = await window.api.loadAudioFile(currentTrack.path)
      const blob = new Blob([audioBuffer], { type: 'audio/mpeg' })
      const blobUrl = URL.createObjectURL(blob)

      wavesurfer.current?.load(blobUrl)
    }

    const handleBeforeUnload = () => {
      if (!wavesurfer.current) return
      const position = wavesurfer.current.getCurrentTime()
      api.setSession(currentPlaylist.id, { trackId: currentTrack?.id, timePosition: position ?? 0 })
    }

    wavesurfer.current?.on('ready', handleOnReady)
    wavesurfer.current?.on('redrawcomplete', handleOnRedrawCompleted)
    wavesurfer.current?.on('interaction', handleSetNewTime)
    wavesurfer.current?.on('load', handleOnLoad)
    wavesurfer.current?.on('audioprocess', handleAudioprocess)
    wavesurfer.current?.on('finish', playNext)
    window.addEventListener('beforeunload', handleBeforeUnload)
    loadTrack()

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      wavesurfer.current?.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack])

  const handleVolumeChange = (newVolume: number) => {
    changeVolume(newVolume)
    wavesurfer.current?.setVolume(newVolume)
  }

  const handleMute = () => {
    wavesurfer.current?.setMuted(!muted)
    setMuted(!muted)
  }

  const handlePlayPause = () => {
    wavesurfer.current?.playPause()
    setIsPlaying(!isPlaying)
  }

  const renderVolumeIcon = () => {
    if (muted || !volume) return <MuteIcon className=" h-4 w-4" />
    if (volume <= 0.33) return <VolumeLowIcon className=" h-4 w-4" />
    if (volume <= 0.66) return <VolumeIcon className=" h-4 w-4" />
    return <VolumeFullIcon className=" h-4 w-4" />
  }

  return (
    <div className=" w-full px-4 pb-4 text-white rounded-lg flex flex-col items-center gap-3  [-webkit-app-region:drag]">
      {!currentPlaylist.tracks.length && (
        <div className="w-full h-[202px] flex justify-center items-center  [-webkit-app-region:drag]">
          <EmptyFolderIcon className="w-24 h-24 text-primary" />
        </div>
      )}
      <div
        className={clsx('flex flex-col gap-3 w-full items-center h-[110px] mt-2', {
          hidden: !currentPlaylist.tracks.length
        })}
      >
        <div
          className={clsx(
            'whitespace-nowrap truncate max-w-[80%] flex flex-col gap-1 mb-2',
            !isLoading && 'animate-fade-in-up',
            isLoading && 'hidden'
          )}
        >
          <span className="whitespace-nowrap text-center w-full truncate text-xl font-medium">
            {audioFileName}
          </span>
          <span className="whitespace-nowrap text-center w-full truncate text-md text-secondary">
            {currentTrack?.artist}
          </span>
        </div>
        {isLoading && <WaveLoader />}
        <div
          ref={waveformRef}
          className={clsx(
            'w-full  overflow-hidden rounded cursor-pointer [-webkit-app-region:no-drag]',
            !isLoading && 'animate-fade-in-up',
            isLoading && 'hidden'
          )}
        />
      </div>

      <div
        className={clsx('w-full flex justify-between items-center text-sm text-grey', {
          hidden: !currentTrack
        })}
      >
        <span>{formatTime(currentTime, duration >= 3600)}</span>
        <div className="flex gap-1 items-center">
          <button
            className="text-secondary hover:text-primary [-webkit-app-region:no-drag] transition-color duration-200"
            onClick={handleMute}
          >
            {renderVolumeIcon()}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
            className="h-1 accent-primary cursor-pointer [-webkit-app-region:no-drag]"
          />
        </div>
        <span>{formatTime(duration)}</span>
      </div>

      <div
        className={clsx('flex items-center gap-6 mt-2', {
          hidden: !currentTrack
        })}
      >
        <PrevIcon
          className="text-white transition-color duration-200 w-6 h-6 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          onClick={playPrev}
        />
        {isPlaying ? (
          <PauseIcon
            onClick={handlePlayPause}
            className="text-white transition-color duration-200 w-8 h-8 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          />
        ) : (
          <PlayIcon
            onClick={handlePlayPause}
            className="text-white transition-color duration-200 w-8 h-8 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          />
        )}
        <NextIcon
          onClick={playNext}
          className="text-white transition-color duration-200 w-6 h-6 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
        />
      </div>
    </div>
  )
}
