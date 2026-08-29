import { clsx } from 'clsx'

import NextIcon from '@renderer/assets/svg-icons/icons/NextIcon'
import PlayIcon from '@renderer/assets/svg-icons/icons/PlayIcon'
import PrevIcon from '@renderer/assets/svg-icons/icons/PrevIcon'

import EmptyFolderIcon from '@renderer/assets/svg-icons/icons/EmptyFolderIcon'
import MuteIcon from '@renderer/assets/svg-icons/icons/MuteIcon'
import PauseIcon from '@renderer/assets/svg-icons/icons/PauseIcon'
import VolumeFullIcon from '@renderer/assets/svg-icons/icons/VolumeFullIcon'
import VolumeIcon from '@renderer/assets/svg-icons/icons/VolumeIcon'
import VolumeLowIcon from '@renderer/assets/svg-icons/icons/VolumeLowIcon'
import { usePlayerControl } from '@renderer/entities/player'
import {
  useTrackControlsActions,
  useTrackControlsView
} from '@renderer/entities/player/views/trackControlsView'
import { formatTime } from '@renderer/shared/utils'
import { WaveLoader } from '@renderer/ui/components'

export const TrackControls = () => {
  const {
    currentTrack,
    currentPlaylist,
    timePosition,
    volume,
    isPlaying,
    isPlayerLoading,
    isMuted
  } = useTrackControlsView()
  const { playNextTrack, playPrevTrack, setVolume, toggleTrackPlay, setMuted } =
    useTrackControlsActions()

  const waveformRef = usePlayerControl()

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume)
  }

  const renderVolumeIcon = () => {
    if (isMuted || !volume) return <MuteIcon className=" h-4 w-4" />
    if (volume <= 0.33) return <VolumeLowIcon className=" h-4 w-4" />
    if (volume <= 0.66) return <VolumeIcon className=" h-4 w-4" />
    return <VolumeFullIcon className=" h-4 w-4" />
  }

  return (
    <div className=" w-full px-4 pb-4 text-white rounded-lg flex flex-col items-center gap-3  [-webkit-app-region:drag]">
      {(!currentPlaylist?.trackIds?.length || !currentTrack) && (
        <div className="w-full h-[202px] flex justify-center items-center  [-webkit-app-region:drag]">
          <EmptyFolderIcon className="w-24 h-24 text-primary" />
        </div>
      )}
      <div
        className={clsx('flex flex-col gap-3 w-full items-center h-[110px] mt-2', {
          hidden: !currentPlaylist?.trackIds?.length || !currentTrack
        })}
      >
        <div
          className={clsx(
            'whitespace-nowrap truncate max-w-[80%] flex flex-col gap-1 mb-2',
            !isPlayerLoading && 'animate-fade-in-up',
            isPlayerLoading && 'hidden'
          )}
        >
          <span className="whitespace-nowrap text-center w-full truncate text-xl font-medium">
            {currentTrack?.title}
          </span>
          <span className="whitespace-nowrap text-center w-full truncate text-md text-secondary">
            {currentTrack?.artist}
          </span>
        </div>
        {isPlayerLoading && <WaveLoader />}
        <div
          ref={waveformRef}
          className={clsx(
            'w-full  overflow-hidden rounded cursor-pointer [-webkit-app-region:no-drag]',
            !isPlayerLoading && 'animate-fade-in-up',
            isPlayerLoading && 'invisible'
          )}
        />
      </div>

      <div
        className={clsx('w-full flex justify-between items-center text-sm text-grey', {
          hidden: !currentTrack
        })}
      >
        <span>{formatTime(timePosition, currentTrack?.duration >= 3600)}</span>
        <div className="flex gap-1 items-center">
          <button
            className="text-secondary hover:text-primary [-webkit-app-region:no-drag] transition-color duration-200"
            onClick={setMuted}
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
        <span>{formatTime(currentTrack?.duration)}</span>
      </div>

      <div
        className={clsx('flex items-center gap-6 mt-2', {
          hidden: !currentTrack
        })}
      >
        <PrevIcon
          className="text-white transition-color duration-200 w-6 h-6 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          onClick={playPrevTrack}
        />
        {isPlaying ? (
          <PauseIcon
            onClick={toggleTrackPlay}
            className="text-white transition-color duration-200 w-8 h-8 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          />
        ) : (
          <PlayIcon
            onClick={toggleTrackPlay}
            className="text-white transition-color duration-200 w-8 h-8 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
          />
        )}
        <NextIcon
          onClick={playNextTrack}
          className="text-white transition-color duration-200 w-6 h-6 cursor-pointer hover:text-primary [-webkit-app-region:no-drag]"
        />
      </div>
    </div>
  )
}
