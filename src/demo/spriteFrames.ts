import type { SpriteAnimation, SpriteSheet } from '../game/scene/artAssets'

export interface FrameRect {
  x: number
  y: number
  width: number
  height: number
}

/** Os quadros são contados da esquerda para a direita e de cima para baixo, como no Phaser. */
export function getFrameRect(sheet: SpriteSheet, frame: number, imageWidth: number): FrameRect {
  const columns = Math.floor(imageWidth / sheet.frameWidth)
  return {
    x: (frame % columns) * sheet.frameWidth,
    y: Math.floor(frame / columns) * sheet.frameHeight,
    width: sheet.frameWidth,
    height: sheet.frameHeight,
  }
}

/** Diz qual quadro mostrar depois de um tempo, respeitando a velocidade e as repetições. */
export function getFrameAt(animation: SpriteAnimation, elapsedMs: number): number {
  const { start, end, frameRate, repeat } = animation
  const frameCount = end - start + 1
  const step = Math.floor((elapsedMs / 1000) * frameRate)
  const isFinished = repeat !== -1 && step >= frameCount * (repeat + 1)
  return isFinished ? end : start + (step % frameCount)
}
