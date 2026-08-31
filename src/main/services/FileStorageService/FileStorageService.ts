import fs from 'fs'
import path from 'path'

export class FileStorageService {
  static walkDirectory(dirPath: string, regexp: RegExp): string[] {
    const result: string[] = []
    const entries = fs.readdirSync(dirPath)

    for (const entry of entries) {
      const full = path.join(dirPath, entry)
      const stats = fs.statSync(full)
      if (stats.isDirectory()) {
        result.push(...FileStorageService.walkDirectory(full, regexp))
      } else if (regexp.test(full)) {
        result.push(full)
      }
    }

    return result
  }

  static async readFileAsBlob(path: string) {
    return await fs.promises.readFile(path)
  }
  static async readFileAsJson(path: string) {
    return await fs.promises.readFile(path, 'utf8')
  }
}
