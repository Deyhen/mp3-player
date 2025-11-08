import { useCallback, useMemo, useState } from 'react'

import { Playlist, Track } from 'src/types/global'
import { TracksContextValue } from './types'
import { usePlaylists } from '../playlists'
import { useApi } from '../api'
import { useQuery } from '@renderer/shared/hooks'

export const useTracksState = (): TracksContextValue & { isLoading: boolean } => {
  const { currentPlaylist, reload } = usePlaylists()
  const [selectedIds, setSelectedIds] = useState<Track['id'][]>([])
  const [defaultTrackTime, setTrackTime] = useState(0)

  const api = useApi()

  const [currentTrackId, setCurrentTrackId] = useState<string | number | null>(
    currentPlaylist.tracks[0]?.id ?? null
  )

  const currentTrack = useMemo(
    () => currentPlaylist.tracks.find((t) => t.id === currentTrackId) ?? undefined,
    [currentPlaylist, currentTrackId]
  )

  const currentIndex = useMemo(
    () => currentPlaylist.tracks.findIndex((t) => t.id === currentTrackId),
    [currentPlaylist, currentTrackId]
  )

  const selectTrack = useCallback(
    (track: Track) => {
      setCurrentTrackId(track.id)
      api.setActiveTrack(track.id)
    },
    [api]
  )

  const seek = useCallback(
    (step: -1 | 1, loop = true) => {
      const { tracks } = currentPlaylist
      if (!tracks.length) return

      const index = currentIndex === -1 ? 0 : currentIndex
      let next = index + step

      if (loop) next = (next + tracks.length) % tracks.length
      else next = Math.min(Math.max(next, 0), tracks.length - 1)

      selectTrack(tracks[next])
    },
    [currentIndex, currentPlaylist, selectTrack]
  )

  const onSelectId = useCallback((id: Track['id']) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
      return next
    })
  }, [])

  const deleteTracks = useCallback(
    (playlist: Playlist, all: boolean) => {
      const idsToDelete = all ? playlist.tracks.map((item) => item.id) : selectedIds
      api.deleteTracks(idsToDelete, playlist).then(() => reload())
    },
    [api, reload, selectedIds]
  )

  const importTracksFromFiles = async () => {
    const newTracks = await api.importFiles(currentPlaylist)
    if (newTracks?.length) reload()
  }

  const importTracksFromFolders = async () => {
    const newTracks = await api.importFolders(currentPlaylist)
    if (newTracks?.length) reload()
  }

  const playNext = useCallback((loop = true) => seek(1, loop), [seek])
  const playPrev = useCallback((loop = true) => seek(-1, loop), [seek])

  const handleGetSession = useCallback((session) => {
    setCurrentTrackId(session.trackState.trackId)
    setTrackTime(session.trackState.timePosition)
  }, [])

  const { isLoading } = useQuery([], api.getSession, { onSuccess: handleGetSession })

  return {
    isLoading,
    selectedIds,
    currentTrack,
    defaultTrackTime,
    importTracksFromFiles,
    importTracksFromFolders,
    onSelectId,
    selectTrack,
    playNext,
    playPrev,
    deleteTracks
  }
}
