import Phaser from 'phaser'
import { KitchenScene } from './KitchenScene'
import type { SceneTable } from './sceneEvents'

export interface SceneSize {
  /** Em pixels da tela, não do CSS: em telas de alta densidade são mais. */
  width: number
  height: number
  /** Pixels da tela para cada pixel da arte. Sempre inteiro. */
  pixelScale: number
  /** Pixels da tela para cada pixel do CSS. */
  pixelRatio: number
}

export interface KitchenGameOptions {
  parent: HTMLElement
  day: number
  size: SceneSize
  initialTables: SceneTable[]
}

export interface KitchenGame {
  resize: (size: SceneSize) => void
  destroy: () => void
}

/** Único ponto que cria o Phaser. Carregue com `import()`: a biblioteca é pesada. */
export function createKitchenGame({
  parent,
  day,
  size,
  initialTables,
}: KitchenGameOptions): KitchenGame {
  const scene = new KitchenScene(day, initialTables, size.pixelScale)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: size.width,
    height: size.height,
    zoom: 1 / size.pixelRatio,
    pixelArt: true,
    banner: false,
    autoFocus: false,
    audio: { noAudio: true },
    // A cena é só para ver. Sem isso, o Phaser prenderia a rolagem da página no celular.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene,
  })

  return {
    resize: ({ width, height, pixelScale, pixelRatio }) => {
      scene.setPixelScale(pixelScale)
      game.scale.setZoom(1 / pixelRatio)
      game.scale.resize(width, height)
    },
    destroy: () => game.destroy(true),
  }
}
