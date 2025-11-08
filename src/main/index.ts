import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import {
  getAllPlaylists,
  deleteTracks,
  importMusicFromFiles,
  importMusicFromFolders
} from './services/musicService'
import { getActiveSession, setActiveSession, setActiveTrack } from './services/activeSessionService'
import { getConfig, setVolume, setSort } from './services/configService'

import fs from 'fs'
import { Playlist, SortTypes, Track } from '../types/global'

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 350,
    height: 500,
    minWidth: 350,
    minHeight: 350,
    maxHeight: 1200,
    maxWidth: 900,
    icon: join(__dirname, '../../resources/favicon.png'),
    show: false,
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.setMaximizable(false)

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

app.whenReady().then(() => {
  let window: BrowserWindow

  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  window = createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) window = createWindow()
  })

  ipcMain.handle('window:close', () => window.close())
  ipcMain.handle('window:minimize', () => window.minimize())

  //music
  ipcMain.handle('music:import-files', () => importMusicFromFiles())
  ipcMain.handle('music:import-folders', () => importMusicFromFolders())
  ipcMain.handle('playlists:get', () => {
    return getAllPlaylists()
  })
  ipcMain.handle('music:load-buffer', async (_e, filePath: string) => {
    return fs.promises.readFile(filePath)
  })
  ipcMain.handle('tracks:delete', (_e, trackIds: string[], playlist: Playlist) => {
    return deleteTracks(trackIds, playlist)
  })

  //session
  ipcMain.handle('session:get', () => getActiveSession())
  ipcMain.handle(
    'session:set',
    (_e, playlistId: Playlist['id'], trackState: { timePosition: number; trackId: Track['id'] }) =>
      setActiveSession(playlistId, trackState)
  )
  ipcMain.handle('session:set-track', (_e, trackId: Track['id']) => setActiveTrack(trackId))

  //config
  ipcMain.handle('config:get', () => getConfig())
  ipcMain.handle('config:set-volume', (_e, volume: number) => setVolume(volume))
  ipcMain.handle('config:set-sort', (_e, sort: SortTypes) => setSort(sort))
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
