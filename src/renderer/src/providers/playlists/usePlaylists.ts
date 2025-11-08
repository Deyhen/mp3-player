import { useContext } from 'react'
import { PlaylistsContext } from './PlaylistsContext'

export const usePlaylists = () => useContext(PlaylistsContext)
