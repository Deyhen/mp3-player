import Store from 'electron-store'
import type { ConfigType, Playlist, Track } from '../types/global'

export interface ActiveSession {
  activePlaylistId: Playlist['id']
  trackState: { timePosition: number; trackId?: Track['id'] }
}

type Schema = {
  playlists: Playlist[]
  activeSession: ActiveSession
  config: ConfigType
}

const defaultPlaylists = [
  {
    tracks: [],
    name: 'Default',
    id: '1'
  }
]

const store = new Store<Schema>({
  name: 'playeer-data',
  defaults: {
    playlists: defaultPlaylists,
    activeSession: {
      activePlaylistId: defaultPlaylists[0].id,
      trackState: { trackId: undefined, timePosition: 0 }
    },
    config: {
      volume: 0.5,
      sort: 'default'
    }
  }
})

export default store
