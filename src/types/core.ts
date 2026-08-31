type WaveformStatus = 'pending' | 'ready' | 'processing' | 'failed'

export interface Track {
  id: string
  path: string
  title: string
  artist: string
  duration: number
  waveformMetadata: {
    waveformStatus: WaveformStatus
    waveformPointsCount: number
    waveformPath?: string
  }
}

export interface Tracks {
  byId: Record<Track['id'], Track>
  allIds: Track['id'][]
}

export interface Playlist {
  id: string
  name: string
  trackIds: Track['id'][]
  createdAt: number
  updatedAt: number
}

export interface Playlists {
  byId: Record<Playlist['id'], Playlist>
  allIds: Playlist['id'][]
}

export type SortTypes = 'duration' | 'default' | 'author' | 'label'

export interface ConfigType {
  volume: number
  sort: SortTypes
}

export interface Session {
  playlistId: Playlist['id']
  trackState: { timePosition: number; trackId: Track['id'] }
}

export interface TracksFilters {
  sort: SortTypes
  searchValue?: string
}

export interface WindowApi {
  session: {
    initSession(): Promise<Session>
    getSession(): Promise<Session>
    setSession(playlistId: Session['playlistId'], trackState: Session['trackState']): Promise<void>
    setActiveTrack(trackId: Track['id']): Promise<void>
  }
  window: {
    minimize(): void
    close(): void
  }
  fileManager: {
    importMusicFromFiles(): Promise<void>
    importMusicFromFolders(): Promise<void>
    loadAudioFile(filePath: string): Promise<ArrayBuffer>
    loadJson(filePath: string): Promise<string>
  }
  tracks: {
    deleteTracks(trackIds: Track['id'][], playlist: Playlist['id']): Promise<Playlist[]>
    getTracks(): Promise<Tracks>
    getTrack(trackId: Track['id']): Promise<Track>

    tracksProcessing(
      callback: ({
        trackId,
        status
      }: {
        trackId: Track['id']
        status: Track['waveformMetadata']['waveformStatus']
      }) => void
    ): VoidFunction
  }
  playlists: {
    getPlaylists(): Promise<Playlists>
    getPlaylist(playlistId: Playlist['id']): Promise<Playlist>
  }
  config: {
    getConfig(): Promise<ConfigType>
    setVolume(volume: number): Promise<void>
    setSort(sort: SortTypes): Promise<void>
  }
}
