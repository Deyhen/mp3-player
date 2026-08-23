import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { CollectionSlice, createCollectionSlice } from './collection'
import { ConfigSlice, createConfigSlice } from './config'
import { createPlayerSlice, PlayerSlice } from './player'
import { createSessionSlice, SessionSlice } from './session'

export type AppState = ConfigSlice & CollectionSlice & SessionSlice & PlayerSlice
export type ImmerMiddleware = [['zustand/immer', never]]

export const useAppStore = create<AppState>()(

  devtools(
    subscribeWithSelector(
      immer((...a) => ({
        ...createConfigSlice(...a),
        ...createCollectionSlice(...a),
        ...createSessionSlice(...a),
        ...createPlayerSlice(...a),
      }))
    ),
    { name: 'MP3 Player Store' }
  )
)
