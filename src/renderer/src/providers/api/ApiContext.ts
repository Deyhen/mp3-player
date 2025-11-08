import { createContext } from 'react'
import type { ApiContextValue } from './types'

export const ApiContext = createContext<ApiContextValue>({
  // Window
  closeWindow: () => undefined,
  minimizeWindow: () => undefined,

  // Music
  importFolders: async () => [],
  importFiles: async () => [],
  getPlaylists: async () => [],
  deleteTracks: async () => [],
  loadAudioFile: async () => new ArrayBuffer(0),

  // Session
  getSession: async () => ({ activePlaylistId: '1', activeTrackId: '1' }),
  setSession: async () => undefined,
  setActiveTrack: async () => undefined,

  // Config
  getConfig: async () => ({ sort: 'default', volume: 0.4 }),
  setVolume: async () => undefined,
  setSort: async () => undefined
})
