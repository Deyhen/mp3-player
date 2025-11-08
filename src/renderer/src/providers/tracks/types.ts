import { Playlist, Track } from 'src/types/global'

export interface TracksContextValue {
  currentTrack?: Track
  selectedIds: Track['id'][]
  defaultTrackTime: number
  importTracksFromFiles: () => void
  importTracksFromFolders: () => void
  onSelectId: (id: Track['id']) => void
  selectTrack: (track: Track) => void
  playNext: VoidFunction
  playPrev: VoidFunction
  deleteTracks: (playlist: Playlist, all: boolean) => void
}
