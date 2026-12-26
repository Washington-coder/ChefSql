import { useCallback } from 'react'
import type { DayId } from '../../game/levels/dayContent'
import { KitchenDirector } from '../../game/scene/KitchenDirector'
import type { PixelPainter } from '../../game/scene/PixelPainter'
import { getSampleTables } from '../../game/scene/sampleTables'
import { SCENE_HEIGHT, SCENE_WIDTH } from '../../game/scene/sceneLayout'
import PixelCanvas from '../PixelCanvas/PixelCanvas'

interface ScenePreviewProps {
  dayId: DayId
  scale: number
  className?: string
}

/** O cenário de um dia, parado, com clientes de exemplo. */
function ScenePreview({ dayId, scale, className }: ScenePreviewProps) {
  const draw = useCallback(
    (painter: PixelPainter) => {
      new KitchenDirector(dayId, getSampleTables(dayId), true).draw(painter, SCENE_WIDTH)
    },
    [dayId],
  )

  return (
    <PixelCanvas
      width={SCENE_WIDTH}
      height={SCENE_HEIGHT}
      scale={scale}
      draw={draw}
      className={className}
    />
  )
}

export default ScenePreview
