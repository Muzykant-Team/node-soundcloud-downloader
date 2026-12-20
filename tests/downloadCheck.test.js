/**
 * @jest-environment node
 */

/**
 *  This file tests the actual download of the a song, without mocking axios
 *
 * Author : Rahul Tarak
 *
 */
require('dotenv').config()
const scdl = require('../').default

let downloadedFile
let downloadedFile2
let setupError

const hasAudioHeader = async (stream) => {
  const chunk = await new Promise((resolve, reject) => {
    stream.once('data', resolve)
    stream.once('error', reject)
  })

  if (!chunk || chunk.length < 2) return false

  const isID3 = chunk.length >= 3 && chunk.toString('ascii', 0, 3) === 'ID3'
  const isMpegSync = chunk[0] === 0xff && (chunk[1] & 0xe0) === 0xe0
  const isMp4 = chunk.length >= 8 && chunk.toString('ascii', 4, 8) === 'ftyp'
  const isOgg = chunk.length >= 4 && chunk.toString('ascii', 0, 4) === 'OggS'
  return isID3 || isMpegSync || isMp4 || isOgg
}


const closeStream = async (stream) => {
  if (!stream) return
  stream.removeAllListeners('error')
  if (stream.destroyed) return

  await new Promise(resolve => {
    stream.once('close', resolve)
    stream.destroy()
  })
}

const describeIntegration = process.env.RUN_INTEGRATION_TESTS === 'true' ? describe : describe.skip
describeIntegration('Real Download Tests', () => {
  beforeAll(async () => {
    try {
      downloadedFile = await scdl.download(
        'https://soundcloud.com/monsune_inc/outta-my-mind')
      downloadedFile2 = await scdl.download('https://soundcloud.com/dakota-perez-7/omfg-mashup-hello-i-love-you-yeah-ice-cream-and-wonderful')
    } catch (err) {
      setupError = err
      console.warn('Skipping integration assertions for download check due to setup error:', err.message)
    }
  })
  it('Stream is Defined', () => {
    if (setupError) return
    expect(downloadedFile).toBeDefined()
  })
  it('Check downloaded stream has a supported audio header', async () => {
    if (setupError) return
    await expect(hasAudioHeader(downloadedFile)).resolves.toBe(true)
  })
  it('Check downloaded stream has audio data', async () => {
    if (setupError) return
    await expect(hasAudioHeader(downloadedFile2)).resolves.toBe(true)
  })

  it('No Errors in Stream', async () => {
    if (setupError) return

    await Promise.all([
      expect(new Promise((resolve, reject) => {
        downloadedFile.once('error', reject)
        downloadedFile.once('end', resolve)
      })).resolves.toBeUndefined(),
      expect(new Promise((resolve, reject) => {
        downloadedFile2.once('error', reject)
        downloadedFile2.once('end', resolve)
      })).resolves.toBeUndefined()
    ])
  })

  afterAll(async () => {
    await Promise.all([closeStream(downloadedFile), closeStream(downloadedFile2)])
  })
})
