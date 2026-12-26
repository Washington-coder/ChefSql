import { useEffect, useRef } from 'react'
import { PixelPainter } from '../../game/scene/PixelPainter'

interface PixelCanvasProps {
  /** Tamanho em pixels de arte. */
  width: number
  height: number
  /** Pixels do CSS para cada pixel de arte. Use números inteiros. */
  scale: number
  /** Precisa ser estável entre renderizações: o desenho é refeito quando ela muda. */
  draw: (painter: PixelPainter) => void
  className?: string
}

/** Um quadro parado da cena, fora do Phaser. Sempre decorativo. */
function PixelCanvas({ width, height, scale, draw, className }: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d')
    if (!context) {
      return
    }
    context.clearRect(0, 0, width, height)
    draw(
      new PixelPainter((x, y, rectWidth, rectHeight, color, alpha) => {
        context.globalAlpha = alpha
        context.fillStyle = color
        context.fillRect(x, y, rectWidth, rectHeight)
      }, 1),
    )
  }, [width, height, draw])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={width}
      height={height}
      style={{ width: width * scale, height: height * scale, imageRendering: 'pixelated' }}
      aria-hidden="true"
    />
  )
}

export default PixelCanvas
