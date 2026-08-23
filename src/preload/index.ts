import { electronAPI } from '@electron-toolkit/preload';
import { contextBridge, ipcRenderer } from 'electron';
import { Playlist, Session, Track, WindowApi } from '../types/core';

const api: WindowApi = {
  session: {
    getSession: () => ipcRenderer.invoke('session:get'),
    setSession: (
      playlistId: Session['playlistId'],
      trackState: Session['trackState']
    ) => ipcRenderer.invoke('session:set', playlistId, trackState),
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
    }
  },
  playlists: { getPlaylists: () => ipcRenderer.invoke('playlists:get') },

  tracks: {
    deleteTracks: (trackIds: Track['id'][], playlist: Playlist) =>
      ipcRenderer.invoke('tracks:delete', trackIds, playlist),
    getTracks: () => ipcRenderer.invoke('tracks:get')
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
