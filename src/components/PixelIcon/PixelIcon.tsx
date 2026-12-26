import { PIXEL_COLORS } from '../../game/art/colors'
import { toPixelRuns, type PixelArt } from '../../game/art/pixelArt'

interface PixelIconProps {
  art: PixelArt
  /** Pixels do CSS para cada pixel do desenho. Use números inteiros. */
  scale?: number
  className?: string
}

/** Um desenho em pixels como SVG, para usar no meio dos textos e botões. Sempre decorativo. */
function PixelIcon({ art, scale = 2, className }: PixelIconProps) {
  const width = Math.max(...art.map((row) => row.length))
  return (
    <svg
      className={className}
      width={width * scale}
      height={art.length * scale}
      viewBox={`0 0 ${width} ${art.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {toPixelRuns(art).map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={run.height}
          fill={PIXEL_COLORS[run.letter]}
        />
      ))}
    </svg>
  )
}

export default PixelIcon
