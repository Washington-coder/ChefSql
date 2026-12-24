import Phaser from 'phaser'
import { DEPTH } from './sceneLayout'

const PIXEL_TEXTURE = 'effect-pixel'

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Partículas são quadradinhos de 2 px, na mesma escala da arte. */
export function createEffectTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(PIXEL_TEXTURE)) {
    return
  }
  scene.make
    .graphics({}, false)
    .fillStyle(0xffffff)
    .fillRect(0, 0, 2, 2)
    .generateTexture(PIXEL_TEXTURE, 2, 2)
}

function burst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  count: number,
  config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig,
): void {
  const emitter = scene.add
    .particles(x, y, PIXEL_TEXTURE, { lifespan: 700, emitting: false, ...config })
    .setDepth(DEPTH.effect)
  emitter.explode(count)
  scene.time.delayedCall(1500, () => emitter.destroy())
}

export function burstSparkles(scene: Phaser.Scene, x: number, y: number): void {
  burst(scene, x, y, 14, {
    speed: { min: 15, max: 50 },
    tint: [0xffc94d, 0xfff7ef],
    alpha: { start: 1, end: 0 },
  })
}

export function burstDust(scene: Phaser.Scene, x: number, y: number): void {
  burst(scene, x, y, 12, {
    speed: { min: 8, max: 30 },
    angle: { min: 200, max: 340 },
    tint: [0xb8a68f, 0xd8c8b0, 0x8a7a6a],
    alpha: { start: 0.9, end: 0 },
  })
}

/** Achata e estica de leve, a partir dos pés. */
export function squashAndStretch(scene: Phaser.Scene, target: Phaser.GameObjects.Sprite): void {
  scene.tweens.add({
    targets: target,
    scaleX: 1.1,
    scaleY: 0.9,
    duration: 110,
    yoyo: true,
    ease: 'Quad.easeOut',
    onComplete: () => target.setScale(1),
  })
}
