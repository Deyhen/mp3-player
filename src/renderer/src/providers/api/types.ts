import { Playlist, Track, SortTypes } from 'src/types/global'

export interface ApiContextValue {
  closeWindow: VoidFunction
  minimizeWindow: VoidFunction

  importFolders: (playlist: Playlist) => Promise<Track[]>
  importFiles: (playlist: Playlist) => Promise<Track[]>
  getPlaylists: () => Promise<Playlist[]>
  deleteTracks: (trackIds: Track['id'][], playlist: Playlist) => Promise<Playlist[]>
  loadAudioFile: (path: string) => Promise<ArrayBuffer>

  getSession: () => Promise<{ activePlaylistId: Playlist['id']; activeTrackId: Track['id'] }>
  setSession: (
    playlistId: Playlist['id'],
    trackState: { timePosition: number; trackId?: Track['id'] }
  ) => Promise<void>
  setActiveTrack: (trackId: Track['id']) => Promise<void>

  getConfig: () => Promise<{ volume: number; sort: SortTypes }>
  setVolume: (volume: number) => Promise<void>
  setSort: (sort: SortTypes) => Promise<void>
}
