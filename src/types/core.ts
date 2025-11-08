export interface Track {
  id: string
  path: string
  title: string
  artist: string
  duration: number
}

export interface Playlist {
  tracks: Track[]
  id: string
  name: string
}

export type SortTypes = 'duration' | 'default' | 'author' | 'label'

export interface ConfigType {
  volume: number
  sort: SortTypes
}

export interface Session {
  playlistId: Playlist['id']
  trackState: { timePosition: number; trackId?: Track['id'] }
}

export interface TracksFilters {
  sort: SortTypes
  searchValue?: string
}

export interface WindowApi {
  session: {
    getSession(): Promise<Session>
    setSession(playlistId: Session['playlistId'], trackState: Session['trackState']): Promise<void>
    setActiveTrack(trackId: Track['id']): Promise<void>
  }
  window: {
    minimize(): void
    close(): void
  }

  fileManager: {
    importMusicFromFiles(): Promise<Track[]>
    importMusicFromFolders(): Promise<Track[]>
    loadAudioFile(filePath: string): Promise<ArrayBuffer>
  }
  tracks: {
    deleteTracks(trackIds: Track['id'][], playlist: Playlist): Promise<Playlist[]>
  }
  playlists: { getPlaylists(): Promise<Playlist[]> }
  config: {
    getConfig(): Promise<ConfigType>
    setVolume(volume: number): Promise<void>
    setSort(sort: SortTypes): Promise<void>
  }
}
