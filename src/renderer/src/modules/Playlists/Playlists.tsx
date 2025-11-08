import { PlaylistsSelector, TracksList, BottomPanel } from './components'

export const Playlists = () => {
  return (
    <section className="border-t border-grey-dark w-full flex flex-col overflow-hidden">
      <PlaylistsSelector />
      <TracksList />
      <BottomPanel />
    </section>
  )
}
