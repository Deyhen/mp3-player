import { WindowApi } from '../core'

declare global {
  interface Window {
    api: WindowApi
    electron: (typeof import('@electron-toolkit/preload'))['electronAPI']
  }
}
