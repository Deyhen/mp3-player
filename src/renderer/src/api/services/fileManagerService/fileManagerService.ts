import { FileManagerServiceIE } from '@renderer/api/types/api'
import { BaseService } from '../baseService'

export class FileManagerService extends BaseService implements FileManagerServiceIE {
  async importFiles() {
    return await this.bridge.fileManager.importMusicFromFiles()
  }

  async importFolders() {
    return await this.bridge.fileManager.importMusicFromFolders()
  }

  async loadAudioFile(path: string) {
    return await this.bridge.fileManager.loadAudioFile(path)
  }
}
