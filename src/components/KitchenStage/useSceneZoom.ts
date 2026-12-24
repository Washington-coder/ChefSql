import { useEffect, useState } from 'react'
import { SCENE_HEIGHT, SCENE_WIDTH } from '../../game/scene/sceneLayout'

/** Parte da altura da janela que a cena pode ocupar, para sobrar espaço para o editor. */
const MAX_HEIGHT_RATIO = 0.55

/**
 * Cada pixel da arte ocupa um número inteiro de pixels do monitor, para nada ficar torto.
 * Em telas de alta densidade isso permite meios-termos, como 1,5. Abaixo de 480 px a cena encolhe.
 */
export function calculateSceneZoom(
  windowWidth: number,
  windowHeight: number,
  pixelRatio: number,
): number {
  const widthZoom = windowWidth / SCENE_WIDTH
  if (widthZoom < 1) {
    return widthZoom
  }
  const heightZoom = (windowHeight * MAX_HEIGHT_RATIO) / SCENE_HEIGHT
  const zoom = Math.floor(Math.min(widthZoom, heightZoom) * pixelRatio) / pixelRatio
  return Math.max(1, zoom)
}

function readZoom(): number {
  return calculateSceneZoom(
    document.documentElement.clientWidth,
    window.innerHeight,
    window.devicePixelRatio,
  )
}

export function useSceneZoom(): number {
  const [zoom, setZoom] = useState(readZoom)

  useEffect(() => {
    const handleResize = () => setZoom(readZoom())
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return zoom
}
