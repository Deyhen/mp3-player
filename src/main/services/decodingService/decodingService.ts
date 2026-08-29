import { spawn } from 'child_process'
import { app } from 'electron'
import ffmpegPath from 'ffmpeg-static'
import fs from 'node:fs'
import path from 'node:path'
import store from '../../store'
import {
  DECODE_FRAMES_PER_BUCKET,
  DECODE_SAMPLE_RATE,
  DECODE_VERSION,
  NORMALIZATION_TARGET
} from './constants'

type WaveFormProperties = {
  min: number
  max: number
  p95: number
  median: number
}

function normalizeRms(float32Rms: Float32Array): Float32Array {
  const properties = analyzeWaveform(float32Rms)
  if (properties.p95 === 0) return float32Rms
  const gain = NORMALIZATION_TARGET / properties.p95

  const normalizedRms = float32Rms.map((n) => {
    return Math.min(1, n * gain)
  })

  return normalizedRms
}

function analyzeWaveform(float32Rms: Float32Array): WaveFormProperties {
  const rms = float32Rms

  if (float32Rms.length > 0) {
    const sortedRms = Array.from(rms).sort((a, b) => a - b)
    const min = sortedRms[0]
    const max = sortedRms[sortedRms.length - 1]
    const median =
      sortedRms.length % 2
        ? sortedRms[Math.floor(sortedRms.length / 2)]
        : (sortedRms[sortedRms.length / 2] + sortedRms[sortedRms.length / 2 - 1]) / 2
    const p95 = sortedRms[Math.floor(sortedRms.length * 0.95)]

    return {
      min,
      max,
      median,
      p95
    }
  }

  return {
    min: 0,
    max: 0,
    median: 0,
    p95: 0
  }
}

async function saveWaveform(trackId: string, rms: Float32Array) {
  const userDataPath = app.getPath('userData')
  const trackDir = path.join(userDataPath, 'tracks', trackId)

  await fs.promises.mkdir(trackDir, { recursive: true })

  const waveformJson = JSON.stringify({
    sampleRate: DECODE_SAMPLE_RATE,
    framesPerBucket: DECODE_FRAMES_PER_BUCKET,
    decodeVersion: DECODE_VERSION,
    rms: Array.from(rms)
  })

  const trackJson = path.join(trackDir, 'waveform.json')

  await fs.promises.writeFile(trackJson, waveformJson, 'utf8')

  return trackJson
}

async function decodeTrack(path: string): Promise<Float32Array> {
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

async function processTrack(id: string, onStatusChanges: (id: string, status: string) => void) {
  const tracks = store.get('tracks')
  const track = tracks.byId[id]
  store.set('tracks', {
    ...tracks,
    byId: {
      ...tracks.byId,
      [id]: {
        ...track,
        waveformMetadata: { ...track.waveformMetadata, waveformStatus: 'processing' }
      }
    }
  })

  try {
    const decodedNormalizedRms = await decodeTrack(track.path)
    const waveformPath = await saveWaveform(track.id, decodedNormalizedRms)

    const currentTracks = store.get('tracks')
    const currentTrack = currentTracks.byId[id]

    store.set('tracks', {
      ...currentTracks,
      byId: {
        ...currentTracks.byId,
        [id]: {
          ...currentTrack,
          waveformMetadata: {
            ...currentTrack.waveformMetadata,
            waveformStatus: 'ready',
            waveformPath
          }
        }
      }
    })

    onStatusChanges(id, 'ready')
  } catch (error) {
    console.error(error)
    const currentTracks = store.get('tracks')
    const currentTrack = currentTracks.byId[id]
    store.set('tracks', {
      ...currentTracks,
      byId: {
        ...currentTracks.byId,
        [id]: {
          ...currentTrack,
          waveformMetadata: {
            ...currentTrack.waveformMetadata,
            waveformStatus: 'failed'
          }
        }
      }
    })
    onStatusChanges(id, 'failed')
  }
}

export async function decodeTracks(
  ids: string[],
  onStatusChanges: (id: string, status: string) => void
) {
  // TODO Реализовать потоковую обработку треков с пулом
  for (let offset = 0; offset < ids.length; offset++) {
    await processTrack(ids[offset], onStatusChanges)
  }
}
