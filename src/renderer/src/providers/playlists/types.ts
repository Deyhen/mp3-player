import { Playlist } from 'src/types/global'

export interface PlaylistsContextValue {
  playlists: Playlist[]
  currentPlaylist: Playlist
  showedPlaylist: Playlist
  selectPlaylist: (playlist: Playlist, type: 'showed' | 'current') => void
  reload: () => Promise<void>
}
