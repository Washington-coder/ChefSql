// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { SpriteManifest, SpriteSheet } from './artAssets'
import { SCENE_HEIGHT, SCENE_WIDTH } from './sceneLayout'

const SPRITES_DIR = 'public/assets/sprites'
const SCENES_DIR = 'public/assets/scenes'
const PNG_SIGNATURE = '89504e470d0a1a0a'

const manifest = JSON.parse(readFileSync(`${SPRITES_DIR}/sprites.json`, 'utf8')) as SpriteManifest

function readPng(path: string) {
  const bytes = readFileSync(path)
  if (bytes.subarray(0, 8).toString('hex') !== PNG_SIGNATURE) {
    throw new Error(`${path} is not a PNG file`)
  }
  const colorType = bytes[25]
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    hasTransparency: colorType === 4 || colorType === 6 || bytes.includes('tRNS'),
  }
}

function countFrames(sheet: SpriteSheet): number {
  const { width, height } = readPng(`${SPRITES_DIR}/${sheet.file}`)
  return (width / sheet.frameWidth) * (height / sheet.frameHeight)
}

describe.each(Object.entries(manifest))('sprite sheet "%s"', (name, sheet) => {
  it('has a transparent PNG file with the same name', () => {
    expect(sheet.file).toBe(`${name}.png`)
    expect(existsSync(`${SPRITES_DIR}/${sheet.file}`)).toBe(true)
    expect(readPng(`${SPRITES_DIR}/${sheet.file}`).hasTransparency).toBe(true)
  })

  it('is divided into whole frames', () => {
    expect(countFrames(sheet) % 1).toBe(0)
  })

  it('names at least one animation or frame, all inside the sheet', () => {
    const lastFrame = countFrames(sheet) - 1
    const animations = Object.entries(sheet.animations ?? {})
    const frames = Object.entries(sheet.frames ?? {})

    expect(animations.length + frames.length).toBeGreaterThan(0)
    expect(
      animations.filter(
        ([, { start, end, frameRate }]) =>
          start < 0 || end < start || end > lastFrame || frameRate <= 0,
      ),
    ).toEqual([])
    expect(frames.filter(([, frame]) => frame < 0 || frame > lastFrame)).toEqual([])
  })
})

describe('art folders', () => {
  it('has no sprite file missing from sprites.json', () => {
    const listed = Object.values(manifest).map((sheet) => sheet.file)
    const unlisted = readdirSync(SPRITES_DIR).filter(
      (file) => file !== 'sprites.json' && !listed.includes(file),
    )

    expect(unlisted).toEqual([])
  })

  it.each([1, 2, 3, 4])('has the background and the counter of day %i in scene size', (day) => {
    for (const layer of ['background', 'counter']) {
      const { width, height } = readPng(`${SCENES_DIR}/day-${day}-${layer}.png`)
      expect([width, height]).toEqual([SCENE_WIDTH, SCENE_HEIGHT])
    }
  })
})
