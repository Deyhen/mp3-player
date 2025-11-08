import { createContext } from 'react'
import type { TracksContextValue } from './types'

export const TracksContext = createContext<TracksContextValue>({
  currentTrack: undefined,
  defaultTrackTime: 0,
  selectedIds: [],
  importTracksFromFolders: () => undefined,
  importTracksFromFiles: () => undefined,
  deleteTracks: () => undefined,
  onSelectId: () => undefined,
  selectTrack: () => undefined,
  playNext: () => undefined,
  playPrev: () => undefined
})
