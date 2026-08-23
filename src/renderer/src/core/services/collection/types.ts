import { Playlists, Tracks } from "src/types/core";

export interface CollectionServiceIE {
  loadCollection: () => Promise<{
    loadedPlaylists: Playlists;
    loadedTracks: Tracks
  }>
}
