import { ConfigService } from './bridge/configService'
import { FileManagerService } from './bridge/fileManagerService'
import { PlaylistsService } from './bridge/playlistsService'
import { SessionService } from './bridge/sessionService'
import { TracksService } from './bridge/tracksService'
import { WindowService } from './bridge/windowService'
import { ApiIE } from './types/api'

export class Api implements ApiIE {
  #configService: ConfigService
  #sessionService: SessionService
  #playlistsService: PlaylistsService
  #tracksService: TracksService
  #windowService: WindowService
  #fileManagerService: FileManagerService

  constructor() {
    this.#configService = new ConfigService()
    this.#sessionService = new SessionService()
    this.#playlistsService = new PlaylistsService()
    this.#tracksService = new TracksService()
    this.#windowService = new WindowService()
    this.#fileManagerService = new FileManagerService()
  }

  private static _instance: Api | null = null

  static instance() {
    if (!Api._instance) {
      Api._instance = new Api()
    }
    return Api._instance
  }

  getConfigService(): ConfigService {
    return this.#configService
  }

  getSessionService(): SessionService {
    return this.#sessionService
  }

  getPlaylistsService(): PlaylistsService {
    return this.#playlistsService
  }

  getTracksService(): TracksService {
    return this.#tracksService
  }

  getWindowService(): WindowService {
    return this.#windowService
  }

  getFileManagerService(): FileManagerService {
    return this.#fileManagerService
  }
}

export const useApi = () => {
  return Api.instance()
}
