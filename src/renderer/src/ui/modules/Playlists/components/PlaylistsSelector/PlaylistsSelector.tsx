import PlusMinIcon from '@renderer/assets/svg-icons/icons/PlusMinIcon'
import { useAppStore } from '@renderer/store'
import { selectCollectionLoading, selectPlaylists } from '@renderer/store/collection'
import { selectSessionLoading, selectSessionPlaylistId } from '@renderer/store/session'
import { PlaylistTab } from './components/PlaylistTab'

export const PlaylistsSelector = () => {
  const playlists = useAppStore(selectPlaylists)
  const currentPlaylistId = useAppStore(selectSessionPlaylistId)

  const collectionLoading = useAppStore(selectCollectionLoading)
  const sessionLoading = useAppStore(selectSessionLoading)

  const loading = sessionLoading || collectionLoading

  const currentPlaylist = playlists.byId[currentPlaylistId]

  if (loading) return

  return (
    <section className="pl-4 py-1 flex items-center w-full">
      <div className="flex-1 overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c87720_transparent]">
        <div className="flex gap-4 w-max pb-1">
          {playlists.allIds.map((playlistId) => {
            const playlist = playlists.byId[playlistId]
            return (
              <PlaylistTab
                key={playlistId}
                isSelected={currentPlaylist.id === playlist.id}
              // onSelect={() => selectPlaylist(playlist, 'showed')}
              >
                {playlist.name}
              </PlaylistTab>
            )
          })}
        </div>
      </div>

      <button className="text-secondary hover:text-primary-hover text-xl p-2 transition-color duration-200">
        <PlusMinIcon className="w-6 h-6" />
      </button>
    </section>
  )
}
