import type { ApiContextValue } from './types'
import { Playlist, Track, SortTypes } from 'src/types/global'

export const useApiState = (): ApiContextValue => {
  const closeWindow = () => window.api.close()
  const minimizeWindow = () => window.api.minimize()

  const importFiles = async () => {
    return await window.api.importMusicFromFiles()
  }

  const importFolders = async () => {
    return await window.api.importMusicFromFolders()
  }

  const getPlaylists = async () => {
    return await window.api.getPlaylists()
  }

  const deleteTracks = async (trackIds: Track['id'][], playlist: Playlist) => {
    return await window.api.deleteTracks(trackIds, playlist)
  }

  const loadAudioFile = async (path: string) => {
    return await window.api.loadAudioFile(path)
  }

  const getSession = () => window.api.getSession()
  const setSession = (
    playlistId: Playlist['id'],
    trackState: { timePosition: number; trackId?: Track['id'] }
  ) => window.api.setSession(playlistId, trackState)

  const setActiveTrack = (trackId: Track['id']) => window.api.setActiveTrack(trackId)

  const getConfig = () => window.api.getConfig()
  const setVolume = (volume: number) => window.api.setVolume(volume)
  const setSort = (sort: SortTypes) => window.api.setSort(sort)

  return {
    closeWindow,
    minimizeWindow,
    importFolders,
    importFiles,
    getPlaylists,
    deleteTracks,
    loadAudioFile,
    getSession,
    setSession,
    setActiveTrack,
    getConfig,
    setVolume,
    setSort
  }
}
