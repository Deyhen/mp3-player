import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ApiProvider } from './providers/api'
import { TracksProvider } from './providers/tracks'
import { PlaylistsProvider } from './providers/playlists'
import { ConfigProvider } from './providers/config'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ApiProvider>
      <PlaylistsProvider>
        <TracksProvider>
          <ConfigProvider>
            <App />
          </ConfigProvider>
        </TracksProvider>
      </PlaylistsProvider>
    </ApiProvider>
  </StrictMode>
)
