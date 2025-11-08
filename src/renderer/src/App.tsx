import { Frame, Playlists, TrackControls } from './modules'

function App(): React.JSX.Element {
  return (
    <main className="flex flex-col h-screen pb-9">
      <Frame />
      <TrackControls />
      <Playlists />
    </main>
  )
}

export default App
