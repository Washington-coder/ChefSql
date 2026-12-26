import { PIXEL_COLORS } from '../art/colors'
import { DIGIT_ART } from '../art/digits'
import { toPixelRuns, type PixelArt } from '../art/pixelArt'

/** Pinta um retângulo em pixels da tela. É a única coisa que muda entre o Phaser e um canvas comum. */
export type FillRect = (
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  alpha: number,
) => void

interface Transform {
  x: number
  y: number
  scaleX: number
  scaleY: number
}

const DIGIT_SPACING = 4

/**
 * Desenha na grade de pixel art e arredonda cada borda para o pixel da tela. Assim um personagem
 * desliza suavemente, em vez de saltar um pixel de arte por vez, e nenhuma emenda aparece.
 */
export class PixelPainter {
  private transform: Transform = { x: 0, y: 0, scaleX: 1, scaleY: 1 }
  private alpha = 1
  private readonly fillRect: FillRect
  /** Pixels da tela para cada pixel da arte. */
  private readonly pixelScale: number

  constructor(fillRect: FillRect, pixelScale: number) {
    this.fillRect = fillRect
    this.pixelScale = pixelScale
  }

  /** Desenha em volta de um ponto. Escala negativa em x espelha o desenho. */
  group(x: number, y: number, scaleX: number, scaleY: number, draw: () => void): void {
    const parent = this.transform
    this.transform = {
      x: parent.x + x * parent.scaleX,
      y: parent.y + y * parent.scaleY,
      scaleX: parent.scaleX * scaleX,
      scaleY: parent.scaleY * scaleY,
    }
    draw()
    this.transform = parent
  }

  fade(alpha: number, draw: () => void): void {
    const parent = this.alpha
    this.alpha = parent * Math.max(0, Math.min(1, alpha))
    draw()
    this.alpha = parent
  }

  rect(x: number, y: number, width: number, height: number, color: string): void {
    const { transform, pixelScale } = this
    const toScreenX = (value: number) =>
      Math.round((transform.x + value * transform.scaleX) * pixelScale)
    const toScreenY = (value: number) =>
      Math.round((transform.y + value * transform.scaleY) * pixelScale)
    const [left, right] = [toScreenX(x), toScreenX(x + width)].sort((a, b) => a - b)
    const [top, bottom] = [toScreenY(y), toScreenY(y + height)]
    if (right > left && bottom > top && this.alpha > 0) {
      this.fillRect(left, top, right - left, bottom - top, color, this.alpha)
    }
  }

  art(art: PixelArt, x: number, y: number, colors = PIXEL_COLORS): void {
    for (const run of toPixelRuns(art)) {
      this.rect(x + run.x, y + run.y, run.width, run.height, colors[run.letter])
    }
  }

  /** Apoia o desenho em um ponto: centralizado na horizontal, com a base em `bottom`. */
  standingArt(art: PixelArt, x: number, bottom: number, scale = 1): void {
    this.group(x, bottom, scale, scale, () =>
      this.art(art, -Math.floor(art[0].length / 2), -art.length),
    )
  }

  /** Retângulo com os quatro cantos cortados. */
  roundedRect(x: number, y: number, width: number, height: number, color: string): void {
    this.rect(x + 1, y, width - 2, height, color)
    this.rect(x, y + 1, width, height - 2, color)
  }

  disc(centerX: number, centerY: number, radius: number, color: string): void {
    for (let row = -radius; row < radius; row += 1) {
      const halfWidth = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2))
      this.rect(centerX - halfWidth, centerY + row, halfWidth * 2, 1, color)
    }
  }

  /** Número inteiro positivo, centralizado em x. */
  number(value: number, x: number, y: number, color: string): void {
    const digits = String(value)
    const left = Math.floor(x - (digits.length * DIGIT_SPACING - 1) / 2)
    ;[...digits].forEach((digit, index) =>
      this.art(DIGIT_ART[digit] ?? [], left + index * DIGIT_SPACING, y, { x: color }),
    )
  }
}
