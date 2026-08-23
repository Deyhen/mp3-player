import { useInitApp } from './core/effects/app/useInitApp'
import { Frame, Playlists, TrackControls } from './ui/modules'

function App(): React.JSX.Element {
  useInitApp()
  return (
    <main className="flex flex-col h-screen pb-9">
      <Frame />
      <TrackControls />
      <Playlists />
    </main>
  )
}

export default App
