import { usePlaylists } from '@renderer/providers/playlists'
import { PlaylistTab } from './components/PlaylistTab'
import PlusMinIcon from '@renderer/shared/svg-icons/icons/PlusMinIcon'

export const PlaylistsSelector = () => {
  const { playlists, currentPlaylist, showedPlaylist, selectPlaylist } = usePlaylists()

  return (
    <section className="pl-4 py-1 flex items-center w-full">
      <div className="flex-1 overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c87720_transparent]">
        <div className="flex gap-4 w-max pb-1">
          {playlists.map((playlist) => (
            <PlaylistTab
              key={playlist.id}
              isSelected={currentPlaylist.id === playlist.id}
              isShowed={showedPlaylist.id === playlist.id}
              onSelect={() => selectPlaylist(playlist, 'showed')}
            >
              {playlist.name}
            </PlaylistTab>
          ))}
        </div>
      </div>

      <button className="text-secondary hover:text-primary-hover text-xl p-2 transition-color duration-200">
        <PlusMinIcon className="w-6 h-6" />
      </button>
    </section>
  )
}
