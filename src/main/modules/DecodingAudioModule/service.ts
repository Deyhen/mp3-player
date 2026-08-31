import { spawn } from 'child_process'
import { app } from 'electron'
import ffmpegPath from 'ffmpeg-static'
import path from 'path'
import { FileStorageController } from '../FileStorageModule'
import { TracksController } from '../TracksModule'
import { DECODE_FRAMES_PER_BUCKET, DECODE_SAMPLE_RATE, DECODE_VERSION } from './constants'
import { normalizeRms } from './utils'

export class DecodingAudioService {
  private static async saveWaveform(trackId: string, rms: Float32Array) {
    const userDataPath = app.getPath('userData')
    const trackDir = path.join(userDataPath, 'tracks', trackId)

    await FileStorageController.makeDir(trackDir)

    const waveformJson = JSON.stringify({
      sampleRate: DECODE_SAMPLE_RATE,
      framesPerBucket: DECODE_FRAMES_PER_BUCKET,
      decodeVersion: DECODE_VERSION,
      rms: Array.from(rms)
    })

    const trackJson = path.join(trackDir, 'waveform.json')

    await FileStorageController.writeFile(trackJson, waveformJson, 'utf8')

    return trackJson
  }

  private static decodeTrack(path: string): Promise<Float32Array> {
    return new Promise((resolve, reject) => {
      try {
        if (!ffmpegPath) return reject(new Error('ffmpegPath is undefined'))
        const ffmpegProcess = spawn(ffmpegPath, [
          '-i',
          path,
          '-vn',
          '-ac',
          '2',
          '-ar',
          String(DECODE_SAMPLE_RATE),
          '-f',
          'f32le',
          'pipe:1'
        ])

        let numberRms: number[] = []
        let sumSquares = 0
        let framesInBucket = 0
        let remainingBytes = Buffer.from([])

        ffmpegProcess.stdout.on('data', (chunk: Buffer) => {
          let offset: number
          const bufferToProcess = Buffer.concat([remainingBytes, chunk])

          for (offset = 0; offset + 8 <= bufferToProcess.length; offset += 8) {
            const left = bufferToProcess.readFloatLE(offset)
            const right = bufferToProcess.readFloatLE(offset + 4)

            sumSquares += Math.pow(left, 2) + Math.pow(right, 2)
            framesInBucket++
            if (framesInBucket === DECODE_FRAMES_PER_BUCKET) {
              const bucket = Math.sqrt(sumSquares / (DECODE_FRAMES_PER_BUCKET * 2))
              numberRms.push(bucket)

              framesInBucket = 0
              sumSquares = 0
            }
          }

          remainingBytes = bufferToProcess.subarray(offset)
        })
        ffmpegProcess.stdout.on('end', () => {
          if (framesInBucket === 0) return
          const BUCKET = Math.sqrt(sumSquares / (framesInBucket * 2))
          numberRms.push(BUCKET)

          framesInBucket = 0
          sumSquares = 0
        })
        ffmpegProcess.on('close', (code) => {
          if (code !== 0) return reject(new Error(`ffmpegProcess close with code ${code}`))
          const rms = new Float32Array(numberRms)
          numberRms = []

          resolve(normalizeRms(rms))
        })
        ffmpegProcess.on('error', (error) => {
          reject(error)
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  static async processTrack(id: string, onStatusChanges: (id: string, status: string) => void) {
    const track = TracksController.getTrack(id)
    TracksController.updateTrack(id, {
      ...track,
      waveformMetadata: { ...track.waveformMetadata, waveformStatus: 'processing' }
    })

    try {
      const decodedNormalizedRms = await DecodingAudioService.decodeTrack(track.path)
      const waveformPath = await DecodingAudioService.saveWaveform(track.id, decodedNormalizedRms)

      const currentTrack = TracksController.getTrack(id)

      TracksController.updateTrack(id, {
        ...currentTrack,
        waveformMetadata: {
          ...currentTrack.waveformMetadata,
          waveformStatus: 'ready',
          waveformPath
        }
      })

      onStatusChanges(id, 'ready')
    } catch (error) {
      console.error(error)
      const currentTrack = TracksController.getTrack(id)
      TracksController.updateTrack(id, {
        ...currentTrack,
        waveformMetadata: {
          ...currentTrack.waveformMetadata,
          waveformStatus: 'failed'
        }
      })
      onStatusChanges(id, 'failed')
    }
  }
}
