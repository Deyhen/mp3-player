import Store from 'electron-store'
import type { ConfigType, Playlist, Playlists, Session, Tracks } from '../types/core'

type Schema = {
  playlists: Playlists
  tracks: Tracks
  session: Session
  config: ConfigType
}

const defaultPlaylist: Playlist = {
  id: '1',
  name: 'Default',
  trackIds: [],
  createdAt: Date.now(),
  updatedAt: Date.now()
}

const store = new Store<Schema>({
  name: 'player-data',
  defaults: {
    playlists: {
      byId: { [defaultPlaylist.id]: defaultPlaylist },
      allIds: [defaultPlaylist.id]
    },
    tracks: {
      byId: {},
      allIds: []
    },
    session: {
      playlistId: defaultPlaylist.id,
      trackState: { timePosition: 0, trackId: '' }
    },
    config: {
      volume: 0.5,
      sort: 'default'
    }
  }
})

export default store
