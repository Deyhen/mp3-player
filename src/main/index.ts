import { electronApp, is, optimizer } from '@electron-toolkit/utils'
import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import { getSession, setActiveTrack, setSession } from './services/activeSessionService'
import { getConfig, setSort, setVolume } from './services/configService'
import {
  // getTracksByIds,
  deleteTracks,
  getAllPlaylists,
  getAllTracks,
  importMusicFromFiles,
  importMusicFromFolders
} from './services/musicService'

import fs from 'fs'
import type { Playlist, Session, SortTypes, Track } from '../types/core'

function createWindow(): BrowserWindow {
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

  // Window controls
  ipcMain.handle('window:close', () => window.close())
  ipcMain.handle('window:minimize', () => window.minimize())

  // Music / File Manager
  ipcMain.handle('music:import-files', () => importMusicFromFiles())
  ipcMain.handle('music:import-folders', () => importMusicFromFolders())
  ipcMain.handle('music:load-buffer', async (_e, filePath: string) => {
    return fs.promises.readFile(filePath)
  })

  // Playlists
  ipcMain.handle('playlists:get', () => getAllPlaylists())

  // Tracks
  ipcMain.handle('tracks:get', () => getAllTracks())
  // ipcMain.handle('tracks:get-by-ids', (_e, trackIds: Track['id'][]) => getTracksByIds(trackIds))
  ipcMain.handle('tracks:delete', (_e, trackIds: Track['id'][], playlistId: Playlist['id']) =>
    deleteTracks(trackIds, playlistId)
  )

  // Session
  ipcMain.handle('session:get', () => getSession())
  ipcMain.handle(
    'session:set',
    (_e, playlistId: Playlist['id'], trackState: Session['trackState']) =>
      setSession(playlistId, trackState)
  )
  ipcMain.handle('session:set-track', (_e, trackId: Track['id']) => setActiveTrack(trackId))

  // Config
  ipcMain.handle('config:get', () => getConfig())
  ipcMain.handle('config:set-volume', (_e, volume: number) => setVolume(volume))
  ipcMain.handle('config:set-sort', (_e, sort: SortTypes) => setSort(sort))
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
