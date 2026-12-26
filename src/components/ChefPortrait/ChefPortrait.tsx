import { drawChef } from '../../game/scene/drawPeople'
import type { PixelPainter } from '../../game/scene/PixelPainter'
import { createSceneState, type ChefState } from '../../game/scene/sceneState'
import PixelCanvas from '../PixelCanvas/PixelCanvas'

interface ChefPortraitProps {
  scale: number
  /** Comemorando, com os braços para cima. */
  isHappy?: boolean
  className?: string
}

const WIDTH = 24
const HEIGHT = 29
/** Os pés ficam abaixo do recorte: ele aparece da cintura para cima, como atrás do balcão. */
const FEET_Y = 35

const { chef: restingChef, clock } = createSceneState(1, [], true)
const CALM_CHEF: ChefState = { ...restingChef, x: WIDTH / 2, y: FEET_Y }
const HAPPY_CHEF: ChefState = {
  ...CALM_CHEF,
  isHappy: true,
  leftHandX: -10,
  leftHandY: -20,
  rightHandX: 10,
  rightHandY: -20,
}

const drawCalmChef = (painter: PixelPainter) => drawChef(painter, clock, CALM_CHEF)
const drawHappyChef = (painter: PixelPainter) => drawChef(painter, clock, HAPPY_CHEF)

function ChefPortrait({ scale, isHappy = false, className }: ChefPortraitProps) {
  return (
    <PixelCanvas
      width={WIDTH}
      height={HEIGHT}
      scale={scale}
      draw={isHappy ? drawHappyChef : drawCalmChef}
      className={className}
    />
  )
}

export default ChefPortrait
