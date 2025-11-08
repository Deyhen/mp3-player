import { ConfigType, Playlist, Session, SortTypes, Track } from 'src/types/core'
import { ConfigService } from '../services/configService'
import { SessionService } from '../services/sessionService'
import { PlaylistsService } from '../services/playlistsService'
import { TracksService } from '../services/tracksService'
import { WindowService } from '../services/windowService'
import { FileManagerService } from '../services/fileManagerService'

export interface ConfigServiceIE {
  getConfig(): Promise<ConfigType>
  setVolume(volume: number): Promise<void>
  setSort(sort: SortTypes): Promise<void>
}
export interface SessionServiceIE {
  getSession(): Promise<Session>
  setSession(playlistId: Session['playlistId'], trackState: Session['trackState']): Promise<void>
  setActiveTrack(trackId: Track['id']): Promise<void>
}
export interface PlaylistsServiceIE {
  getPlaylists(): Promise<Playlist[]>
}
export interface TracksServiceIE {
  deleteTracks(trackIds: Track['id'][], playlist: Playlist): Promise<Playlist[]>
}
export interface WindowServiceIE {
  minimizeWindow(): void
  closeWindow(): void
}
export interface FileManagerServiceIE {
  importFiles(): Promise<Track[]>
  importFolders(): Promise<Track[]>
  loadAudioFile(filePath: string): Promise<ArrayBuffer>
}

export interface ApiIE {
  getConfigService: () => ConfigService
  getSessionService: () => SessionService
  getPlaylistsService: () => PlaylistsService
  getTracksService: () => TracksService
  getWindowService: () => WindowService
  getFileManagerService: () => FileManagerService
}
