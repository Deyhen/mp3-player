import { ConfigService } from './services/configService'
import { FileManagerService } from './services/fileManagerService'
import { PlaylistsService } from './services/playlistsService'
import { SessionService } from './services/sessionService'
import { TracksService } from './services/tracksService'
import { WindowService } from './services/windowService'
import { ApiIE } from './types/api'

class Api implements ApiIE {
   #configService: ConfigService
   #sessionService: SessionService
   #playlistsService: PlaylistsService
   #sessionServiceT: TracksService
   #windowService: WindowService
   #fileManagerService: FileManagerService


  static instance() {
    return new Api()
  }

  getConfigServic: ()  ConfigService
  getSessionService () SessionService
  getPlaylistsService ()  PlaylistsService
  getTracksService ()  TracksService
  getWindowService ()  WindowService
  getFileManagerService ()  FileManagerService
}

export const useApi = () => {
  return Api.instance()
}
