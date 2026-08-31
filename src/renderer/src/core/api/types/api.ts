import { ConfigType, Playlist, Playlists, Session, SortTypes, Track, Tracks } from 'src/types/core'
import { ConfigService } from '../bridge/configService'
import { FileManagerService } from '../bridge/fileManagerService'
import { PlaylistsService } from '../bridge/playlistsService'
import { SessionService } from '../bridge/sessionService'
import { TracksService } from '../bridge/tracksService'
import { WindowService } from '../bridge/windowService'

export interface ConfigServiceIE {
  getConfig(): Promise<ConfigType>
  setVolume(volume: number): Promise<void>
  setSort(sort: SortTypes): Promise<void>
}
export interface SessionServiceIE {
  initSession(): Promise<Session>
  getSession(): Promise<Session>
  setSession(playlistId: Session['playlistId'], trackState: Session['trackState']): Promise<void>
  setActiveTrack(trackId: Track['id']): Promise<void>
}
export interface PlaylistsServiceIE {
  getPlaylists(): Promise<Playlists>
  getPlaylist(playlistId: Playlist['id']): Promise<Playlist>
}
export interface TracksServiceIE {
  deleteTracks(trackIds: Track['id'][], playlist: Playlist['id']): Promise<Playlist[]>
  getTracks(): Promise<Tracks>
  getTrack(trackId: Track['id']): Promise<Track>
}
export interface WindowServiceIE {
  minimizeWindow(): void
  closeWindow(): void
}
export interface FileManagerServiceIE {
  importFiles(): Promise<void>
  importFolders(): Promise<void>
  loadAudioFile(filePath: string): Promise<ArrayBuffer>
  loadJson(filePath: string): Promise<string>
}

export interface ApiIE {
  getConfigService: () => ConfigService
  getSessionService: () => SessionService
  getPlaylistsService: () => PlaylistsService
  getTracksService: () => TracksService
  getWindowService: () => WindowService
  getFileManagerService: () => FileManagerService
}
