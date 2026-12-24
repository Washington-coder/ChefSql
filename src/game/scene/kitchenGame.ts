import Phaser from 'phaser'
import { KitchenScene } from './KitchenScene'
import type { SceneTable } from './sceneEvents'
import { SCENE_HEIGHT, SCENE_WIDTH } from './sceneLayout'

export interface KitchenGameOptions {
  parent: HTMLElement
  day: number
  zoom: number
  initialTables: SceneTable[]
}

export interface KitchenGame {
  setZoom: (zoom: number) => void
  destroy: () => void
}

/** Único ponto que cria o Phaser. Carregue com `import()`: a biblioteca é pesada. */
export function createKitchenGame({
  parent,
  day,
  zoom,
  initialTables,
}: KitchenGameOptions): KitchenGame {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: SCENE_WIDTH,
    height: SCENE_HEIGHT,
    zoom,
    pixelArt: true,
    transparent: true,
    banner: false,
    autoFocus: false,
    audio: { noAudio: true },
    // A cena é só para ver. Sem isso, o Phaser prenderia a rolagem da página no celular.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: new KitchenScene(day, initialTables),
  })

  return {
    setZoom: (nextZoom) => void game.scale.setZoom(nextZoom),
    destroy: () => game.destroy(true),
  }
}
