import { IAudioMetadata } from 'music-metadata'
import { DECODE_FRAMES_PER_BUCKET, DECODE_SAMPLE_RATE } from './constants'
import { DecodingAudioService } from './service'

export class DecodingAudioController {
  static async decodeTracksByIds(
    ids: string[],
    onStatusChanges: (id: string, status: string) => void
  ) {
    // TODO Реализовать потоковую обработку треков с пулом
    for (let offset = 0; offset < ids.length; offset++) {
      await DecodingAudioService.processTrack(ids[offset], onStatusChanges)
    }
  }

  static getTrackWaveformMetadata(metadata: IAudioMetadata) {
    return {
      waveformPointsCount: metadata.format.duration
        ? metadata.format.duration * (DECODE_SAMPLE_RATE / DECODE_FRAMES_PER_BUCKET) // fallback value
        : 0
    }
  }
}
