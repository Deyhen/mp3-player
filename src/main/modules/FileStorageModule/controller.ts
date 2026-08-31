import fs from 'fs'
import { FileStorageService } from './service'

export class FileStorageController {
  static walkDirectory(dirPath: string, regexp: RegExp): string[] {
    return FileStorageService.walkDirectory(dirPath, regexp)
  }

  static async readFileAsBlob(path: string) {
    return await fs.promises.readFile(path)
  }
  static async readFileAsJson(path: string) {
    return await fs.promises.readFile(path, 'utf8')
  }
  static async removeDir(path: string, options?: fs.RmOptions) {
    return await fs.promises.rm(path, {
      recursive: true,
      force: true,
      ...options
    })
  }
  static async makeDir(path: string, options?: fs.MakeDirectoryOptions) {
    return await fs.promises.mkdir(path, { recursive: true, ...options })
  }
  static writeFile(
    ...args: Parameters<typeof fs.promises.writeFile>
  ): ReturnType<typeof fs.promises.writeFile> {
    return fs.promises.writeFile(...args)
  }
}
