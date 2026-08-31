import { parseFile } from 'music-metadata'
import path from 'path'
import { Track } from '../../../types/core'
import { DecodingAudioController } from '../DecodingAudioModule'

export async function parseTracksFromPaths(paths: string[]): Promise<Track[]> {
  const parsed = await Promise.all(
    paths.map(async (file) => {
      try {
        const metadata = await parseFile(file)
        const waveformMetadata = DecodingAudioController.getTrackWaveformMetadata(metadata)
        return {
          id: crypto.randomUUID(),
          path: file,
          title: metadata.common.title ?? path.basename(file),
          artist: metadata.common.artist ?? 'Unknown',
          duration: metadata.format.duration ?? 0,
          waveformMetadata: {
            ...waveformMetadata,
            waveformStatus: 'pending'
          }
        }
      } catch {
        return null
      }
    })
  )

  return parsed.filter(Boolean) as Track[]
}
