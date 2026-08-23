import { formatTime } from '@renderer/shared/utils'
import { useAppStore } from '@renderer/store'
import { selectCollectionLoading, selectPlaylists, selectTracks } from '@renderer/store/collection'
import { selectSearchFilter } from '@renderer/store/config'
import {
  selectSessionActions,
  selectSessionFocusedTracks,
  selectSessionLoading,
  selectSessionPlaylistId,
  selectSessionTrackId
} from '@renderer/store/session'
import { Checkbox } from '@renderer/ui/components'
import clsx from 'clsx'

export const TracksList = () => {
  const focusedTracks = useAppStore(selectSessionFocusedTracks)
  const currentPlaylistId = useAppStore(selectSessionPlaylistId)
  const currentTrackId = useAppStore(selectSessionTrackId)
  const playlists = useAppStore(selectPlaylists)
  const tracks = useAppStore(selectTracks)
  const searchFilter = useAppStore(selectSearchFilter)
  const collectionLoading = useAppStore(selectCollectionLoading)
  const sessionLoading = useAppStore(selectSessionLoading)

  const loading = sessionLoading || collectionLoading

  const { selectTrack, toggleFocusTrack } = useAppStore(selectSessionActions)

  const currentPlaylist = playlists.byId[currentPlaylistId]
  const currentTrack = tracks.byId[currentTrackId]

  const toggleTrackId = (id: string) => {
    toggleFocusTrack(id)
  }

  const handleSelectTrack = (id: string) => {
    selectTrack(id)
  }

  if (loading) return

  return (
    <section className="flex flex-col overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#c87720_transparent]">
      {currentPlaylist.trackIds
        .filter((trackId) => tracks.byId[trackId].title.includes(searchFilter))
        .map((trackId, i) => {
          const track = tracks.byId[trackId]
          return (
            <div
              onClick={() => handleSelectTrack(trackId)}
              key={trackId}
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
                    checked={focusedTracks.includes(track.id)}
                    onChange={() => toggleTrackId(track.id)}
                  />
                </div>
                <span className="text-secondary">{formatTime(track.duration)}</span>
              </div>
            </div>
          )
        })}
    </section>
  )
}
