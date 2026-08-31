import { Playlists, Session, Tracks } from 'src/types/core'

export type PlayMode = 'default' | 'track' | 'playlist'

export interface SaveSessionParams extends Session { }

export interface PlayNextTrackParams {
  playlists: Playlists
  currentPlaylistId: Session['playlistId']
  currentTrackId: Session['trackState']['trackId']
  playMode: PlayMode
}

export interface PlayPrevTrackParams {
  playlists: Playlists
  tracks: Tracks
  currentPlaylistId: Session['playlistId']
  currentTrackState: Session['trackState']
  playMode: PlayMode
}

export interface TrackNavigationResult {
  targetPlaylistId: string
  targetTrackId: string
}

export interface SessionServiceIE {
  initSession: () => Promise<Session>
  loadSession: () => Promise<Session>
  playNextTrack: (params: PlayNextTrackParams) => TrackNavigationResult
  playPrevTrack: (params: PlayPrevTrackParams) => TrackNavigationResult
}
