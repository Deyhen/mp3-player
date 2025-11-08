import { useContext } from 'react'
import { TracksContext } from './TracksContext'

export const useTracks = () => useContext(TracksContext)
