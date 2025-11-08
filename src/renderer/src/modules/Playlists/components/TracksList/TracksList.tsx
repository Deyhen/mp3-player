import { useConfig } from '@renderer/providers/config'
import { usePlaylists } from '@renderer/providers/playlists'
import { useTracks } from '@renderer/providers/tracks'
import { Checkbox } from '@renderer/shared/components'
import { formatTime } from '@renderer/shared/utils'
import clsx from 'clsx'
import { Track } from 'src/types/global'

export const TracksList = () => {
  const { selectTrack, currentTrack, onSelectId, selectedIds } = useTracks()
  const { currentPlaylist } = usePlaylists()
  const { searchFilter } = useConfig()

  const toggleTrackId = (id: string) => {
    onSelectId(id)
  }

  const handleSelectTrack = (track: Track) => {
    selectTrack(track)
  }

  return (
    <section className="flex flex-col overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#c87720_transparent]">
      {currentPlaylist.tracks
        .filter((track) => track.title.includes(searchFilter))
        .map((track, i) => (
          <div
            onClick={() => handleSelectTrack(track)}
            key={track.id}
            className={clsx('cursor-pointer justify-between flex group px-4 py-2', {
              'bg-bg-dark': i % 2
            })}
          >
            <div
              className={clsx('flex flex-col', {
                'first:*:text-primary first:*:underline ': currentTrack?.id === track.id
              })}
            >
              <span className="text-white text-sm group-hover:text-primary-hover max-w-[65vw] truncate underline-offset-2">
                {track.title}
              </span>
              <span className="text-secondary text-xs group-hover:text-grey max-w-[60vw]  truncate underline-offset-2">
                {track.artist}
              </span>
            </div>
            <div className="flex gap-3 items-center">
              <div onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedIds.includes(track.id)}
                  onChange={() => toggleTrackId(track.id)}
                />
              </div>
              <span className="text-secondary">{formatTime(track.duration)}</span>
            </div>
          </div>
        ))}
    </section>
  )
}
