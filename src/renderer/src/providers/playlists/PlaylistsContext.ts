import { createContext } from 'react'
import type { PlaylistsContextValue } from './types'

export const PlaylistsContext = createContext<PlaylistsContextValue>({
  playlists: [],
  currentPlaylist: { id: '1', name: 'Default', tracks: [] },
  showedPlaylist: { id: '1', name: 'Default', tracks: [] },
  selectPlaylist: () => undefined,
  reload: async () => undefined
})
