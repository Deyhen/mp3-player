import { useCallback, useEffect, useMemo, useState } from 'react'

import { Playlist, Track } from 'src/types/global'
import { PlaylistsContextValue } from './types'
import { useApi } from '../api'
import { useQuery } from '@renderer/shared/hooks'

export const usePlaylistsState = (): PlaylistsContextValue & { isLoading: boolean } => {
  const [playlists, setPlaylists] = useState<Playlist[]>([
    {
      tracks: [],
      name: 'Default',
      id: '1'
    }
  ])
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist>(playlists[0])
  const [showedPlaylist, setShowedPlaylist] = useState<Playlist>(playlists[0])
  const [currentPlaylistId, setCurrentPlaylistId] = useState<Playlist['id']>(currentPlaylist.id)

  const api = useApi()

  const currentPlaylistIndex = useMemo(
    () => playlists.findIndex((p) => p.id === currentPlaylistId),
    [currentPlaylistId, playlists]
  )

  const selectPlaylist = useCallback(
    (playlist: Playlist, type: 'showed' | 'current') => {
      if (!playlists.find((item) => item.id === playlist.id)) return
      switch (type) {
        case 'current':
          setCurrentPlaylist(playlist)
          break
        case 'showed':
          setShowedPlaylist(playlist)
          break
      }
    },
    [playlists]
  )

  const handleGetData = useCallback((playlists: Playlist[]) => {
    setPlaylists(playlists)
  }, [])

  const handleGetSession = useCallback(
    (ActiveSession: { activePlaylistId: Playlist['id']; activeTrackId: Track['id'] }) => {
      setCurrentPlaylistId(ActiveSession.activePlaylistId)
    },
    []
  )

  const { isLoading, reload } = useQuery([], api.getPlaylists, { onSuccess: handleGetData })
  const { isLoading: isActiveSessionLoading } = useQuery([], api.getSession, {
    onSuccess: handleGetSession
  })

  useEffect(() => {
    setCurrentPlaylist(playlists[currentPlaylistIndex])
  }, [currentPlaylistIndex, playlists])

  return {
    isLoading: isLoading || isActiveSessionLoading,
    playlists,
    showedPlaylist,
    currentPlaylist,
    selectPlaylist,
    reload
  }
}
