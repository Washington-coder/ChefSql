import type { Scene } from 'phaser'

export const SPRITES_URL = '/assets/sprites'
const SCENES_URL = '/assets/scenes'
const MANIFEST_KEY = 'sprites-manifest'

export interface SpriteAnimation {
  start: number
  end: number
  frameRate: number
  /** -1 repete para sempre; 0 toca uma vez. */
  repeat: number
}

export interface SpriteSheet {
  file: string
  frameWidth: number
  frameHeight: number
  animations?: Record<string, SpriteAnimation>
  /** Quadros soltos, como cada prato ou cada ícone. */
  frames?: Record<string, number>
}

export type SpriteManifest = Record<string, SpriteSheet>

export interface NamedAnimation extends SpriteAnimation {
  key: string
  sheet: string
}

/** Dá a cada animação uma chave única no formato `folha/animação`, como `chef/select`. */
export function listAnimations(manifest: SpriteManifest): NamedAnimation[] {
  return Object.entries(manifest).flatMap(([sheet, { animations = {} }]) =>
    Object.entries(animations).map(([name, animation]) => ({
      ...animation,
      key: `${sheet}/${name}`,
      sheet,
    })),
  )
}

export function getFrame(manifest: SpriteManifest, sheet: string, name: string): number {
  const frame = manifest[sheet]?.frames?.[name]
  if (frame === undefined) {
    throw new Error(`Frame "${name}" not found in sprite sheet "${sheet}"`)
  }
  return frame
}

/** Chame no `preload()` da cena: carrega o cenário do dia e todos os sprites do manifesto. */
export function preloadArt(scene: Scene, day: number): void {
  scene.load.image(`day-${day}-background`, `${SCENES_URL}/day-${day}-background.png`)
  scene.load.image(`day-${day}-counter`, `${SCENES_URL}/day-${day}-counter.png`)

  scene.load.once(
    `filecomplete-json-${MANIFEST_KEY}`,
    (_key: string, _type: string, manifest: SpriteManifest) => {
      for (const [sheet, { file, frameWidth, frameHeight }] of Object.entries(manifest)) {
        scene.load.spritesheet(sheet, `${SPRITES_URL}/${file}`, { frameWidth, frameHeight })
      }
    },
  )
  scene.load.json(MANIFEST_KEY, `${SPRITES_URL}/sprites.json`)
}

/** Chame no começo do `create()` da cena: registra as animações e devolve o manifesto. */
export function createArtAnimations(scene: Scene): SpriteManifest {
  const manifest = scene.cache.json.get(MANIFEST_KEY) as SpriteManifest
  for (const { key, sheet, start, end, frameRate, repeat } of listAnimations(manifest)) {
    if (!scene.anims.exists(key)) {
      const frames = scene.anims.generateFrameNumbers(sheet, { start, end })
      scene.anims.create({ key, frames, frameRate, repeat })
    }
  }
  return manifest
}
