import { FileManagerServiceIE } from '@renderer/core/api/types/api'
import { BaseService } from '../baseService'

export class FileManagerService extends BaseService implements FileManagerServiceIE {
  importFiles = async () => {
    return await this.bridge.fileManager.importMusicFromFiles()
  }

  importFolders = async () => {
    return await this.bridge.fileManager.importMusicFromFolders()
  }

  loadAudioFile = async (path: string) => {
    return await this.bridge.fileManager.loadAudioFile(path)
  }
  loadJson = async (path: string) => {
    return await this.bridge.fileManager.loadJson(path)
  }
}
