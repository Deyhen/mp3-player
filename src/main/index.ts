import { electronApp, is, optimizer } from '@electron-toolkit/utils'
import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'

import type { Playlist, Session, SortTypes, Track } from '../types/core'
import { ConfigController } from './modules/ConfigModule'
import { FileStorageController } from './modules/FileStorageModule'
import { PlaylistsController } from './modules/PlaylistsModule'
import { SessionController } from './modules/SessionModule'
import { TracksController } from './modules/TracksModule'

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

  const onStatusChanges = (id, status) =>
    window.webContents.send('tracks:track-status-changed', { trackId: id, status: status }) // DODO refactor

  // Music / File Manager
  ipcMain.handle('music:import-files', () =>
    TracksController.importTracksFromFiles(onStatusChanges)
  )
  ipcMain.handle('music:import-folders', () =>
    TracksController.importTracksFromFolders(onStatusChanges)
  )
  ipcMain.handle('music:load-buffer', async (_e, filePath: string) => {
    return FileStorageController.readFileAsBlob(filePath)
  })
  ipcMain.handle('music:load-json', async (_e, filePath: string) => {
    return await FileStorageController.readFileAsJson(filePath)
  })

  // Playlists
  ipcMain.handle('playlists:getAll', () => PlaylistsController.getAllPlaylists())
  ipcMain.handle('playlists:get', (_e, playlistId: Playlist['id']) =>
    PlaylistsController.getPlaylist(playlistId)
  )

  // Tracks
  ipcMain.handle('tracks:getAll', () => TracksController.getAllTracks())
  ipcMain.handle('tracks:get', (_e, trackId: Track['id']) => TracksController.getTrack(trackId))
  ipcMain.handle('tracks:delete', (_e, trackIds: Track['id'][], playlistId: Playlist['id']) =>
    PlaylistsController.deleteTracksFromPlaylist(trackIds, playlistId)
  )

  // Session
  ipcMain.handle('session:get', () => SessionController.getSession())
  ipcMain.handle('session:init', () => SessionController.initSession())
  ipcMain.handle(
    'session:set',
    (_e, playlistId: Playlist['id'], trackState: Session['trackState']) =>
      SessionController.updateSession({ playlistId, trackState })
  )
  ipcMain.handle('session:set-track', (_e, trackId: Track['id']) =>
    SessionController.setActiveTrack(trackId)
  )

  // Config
  ipcMain.handle('config:get', () => ConfigController.getConfig())
  ipcMain.handle('config:set-volume', (_e, volume: number) => ConfigController.setVolume(volume))
  ipcMain.handle('config:set-sort', (_e, sort: SortTypes) => ConfigController.setSort(sort))
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
