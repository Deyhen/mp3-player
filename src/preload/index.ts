import { electronAPI } from '@electron-toolkit/preload'
import { contextBridge, ipcRenderer } from 'electron'
import { Playlist, Session, Track, WindowApi } from '../types/core'

const api: WindowApi = {
  session: {
    initSession: () => ipcRenderer.invoke('session:init'),
    getSession: () => ipcRenderer.invoke('session:get'),
    setSession: (playlistId: Session['playlistId'], trackState: Session['trackState']) =>
      ipcRenderer.invoke('session:set', playlistId, trackState),
    setActiveTrack: (trackId: Track['id']) => ipcRenderer.invoke('session:set-track', trackId)
  },
  config: {
    getConfig: () => ipcRenderer.invoke('config:get'),
    setVolume: (volume: number) => ipcRenderer.invoke('config:set-volume', volume),
    setSort: (sort: string) => ipcRenderer.invoke('config:set-sort', sort)
  },

  fileManager: {
    importMusicFromFiles: () => ipcRenderer.invoke('music:import-files'),
    importMusicFromFolders: () => ipcRenderer.invoke('music:import-folders'),
    loadAudioFile: async (filePath: string): Promise<ArrayBuffer> => {
      const buf: Buffer = await ipcRenderer.invoke('music:load-buffer', filePath)
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
    },
    loadJson: async (filePath: string): Promise<string> => {
      return await ipcRenderer.invoke('music:load-json', filePath)
    }
  },
  playlists: {
    getPlaylists: () => ipcRenderer.invoke('playlists:getAll'),
    getPlaylist: (playlistId: Playlist['id']) => ipcRenderer.invoke('playlists:get', playlistId)
  },

  tracks: {
    deleteTracks: (trackIds: Track['id'][], playlistId: Playlist['id']) =>
      ipcRenderer.invoke('tracks:delete', trackIds, playlistId),
    getTracks: () => ipcRenderer.invoke('tracks:getAll'),
    getTrack: (trackId: Track['id']) => ipcRenderer.invoke('tracks:get', trackId),
    tracksProcessing: (
      callback: ({
        trackId,
        status
      }: {
        trackId: Track['id']
        status: Track['waveformMetadata']['waveformStatus']
      }) => void
    ) => {
      const listener = (_e, args) => {
        callback(args)
      }

      ipcRenderer.on('tracks:track-status-changed', listener)

      return () => {
        ipcRenderer.removeListener('tracks:track-status-changed', listener)
      }
    }
  },
  window: {
    close: () => ipcRenderer.invoke('window:close'),
    minimize: () => ipcRenderer.invoke('window:minimize')
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
