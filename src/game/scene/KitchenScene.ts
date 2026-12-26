import Phaser from 'phaser'
import { KitchenDirector } from './KitchenDirector'
import { PixelPainter } from './PixelPainter'
import { sceneEvents, type SceneTable } from './sceneEvents'

/** Depois de uma aba parada, o tempo volta aos poucos em vez de pular a animação inteira. */
const MAX_STEP_SECONDS = 0.05

/** Liga o diretor da cozinha ao Phaser: ouve os eventos do jogo e desenha a cada quadro. */
export class KitchenScene extends Phaser.Scene {
  private readonly director: KitchenDirector
  private graphics!: Phaser.GameObjects.Graphics
  private pixelScale: number

  constructor(day: number, initialTables: SceneTable[], pixelScale: number) {
    super('KitchenScene')
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.director = new KitchenDirector(day, initialTables, isStill)
    this.pixelScale = pixelScale
  }

  create() {
    const { director } = this
    this.graphics = this.add.graphics()
    const subscriptions = [
      sceneEvents.on('queryExecuted', (query) => director.playCommand(query)),
      sceneEvents.on('queryFailed', () => director.playFailure()),
      sceneEvents.on('missionCompleted', ({ servedCustomerIds }) =>
        director.playSuccess(servedCustomerIds),
      ),
      sceneEvents.on('tablesChanged', ({ tables }) => director.syncTables(tables)),
    ]
    this.events.once(Phaser.Scenes.Events.DESTROY, () =>
      subscriptions.forEach((unsubscribe) => unsubscribe()),
    )
  }

  update(_time: number, deltaMs: number) {
    this.director.advance(Math.min(deltaMs / 1000, MAX_STEP_SECONDS))
    this.graphics.clear()
    const painter = new PixelPainter((x, y, width, height, color, alpha) => {
      this.graphics.fillStyle(toColorNumber(color), alpha).fillRect(x, y, width, height)
    }, this.pixelScale)
    this.director.draw(painter, Math.ceil(this.scale.width / this.pixelScale))
  }

  setPixelScale(pixelScale: number) {
    this.pixelScale = pixelScale
  }
}

function toColorNumber(color: string): number {
  return parseInt(color.slice(1), 16)
}
