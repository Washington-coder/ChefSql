import { useEffect, useState } from 'react'
import type { SceneSize } from '../../game/scene/kitchenGame'
import { SCENE_HEIGHT, SCENE_WIDTH } from '../../game/scene/sceneLayout'

/** Parte da altura da janela que a cena pode ocupar, para sobrar espaço para o editor. */
const MAX_HEIGHT_RATIO = 0.55

/**
 * A cena ocupa a largura toda. Cada pixel da arte vira um número inteiro de pixels da tela, para
 * nada ficar torto, e a altura acompanha essa escala.
 */
export function calculateSceneSize(
  windowWidth: number,
  windowHeight: number,
  pixelRatio: number,
): SceneSize {
  const width = Math.round(windowWidth * pixelRatio)
  const maxHeight = windowHeight * pixelRatio * MAX_HEIGHT_RATIO
  const fittingScale = Math.floor(Math.min(width / SCENE_WIDTH, maxHeight / SCENE_HEIGHT))
  const pixelScale = Math.max(1, fittingScale)
  return { width, height: SCENE_HEIGHT * pixelScale, pixelScale, pixelRatio }
}

function readSceneSize(): SceneSize {
  return calculateSceneSize(
    document.documentElement.clientWidth,
    window.innerHeight,
    window.devicePixelRatio,
  )
}

export function useSceneSize(): SceneSize {
  const [size, setSize] = useState(readSceneSize)

  useEffect(() => {
    const handleResize = () => setSize(readSceneSize())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return size
}
