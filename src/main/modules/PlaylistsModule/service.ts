import { PlaylistsController } from '.'
import { Playlist, Track } from '../../../types/core'
import { TracksController } from '../TracksModule'

export class PlaylistsService {
  static deleteTracksFromPlaylist(trackIdsToDelete: Track['id'][], playlistId: Playlist['id']) {
    const tracks = TracksController.getAllTracks()
    const playlist = PlaylistsController.getPlaylist(playlistId)

    if (!playlist) {
      throw new Error('playlist not found')
    }

    const updatedPlaylist: Playlist = {
      ...playlist,
      trackIds: playlist.trackIds.filter((id) => !trackIdsToDelete.includes(id)),
      updatedAt: Date.now()
    }

    PlaylistsController.updatePlaylist(playlistId, updatedPlaylist)

    // Remove tracks that are no longer referenced by any playlist
    const allPlaylistTrackIds = new Set<string>()
    const updatedPlaylists = PlaylistsController.getAllPlaylists()

    for (const id of updatedPlaylists.allIds) {
      for (const trackId of updatedPlaylists.byId[id].trackIds) {
        allPlaylistTrackIds.add(trackId)
      }
    }

    const tracksToDelete: string[] = []

    for (const trackId of tracks.allIds) {
      if (allPlaylistTrackIds.has(trackId)) {
        tracksToDelete.push(trackId)
      }
    }

    TracksController.deleteTracks(tracksToDelete)
  }
}
