import { deliverDish } from './dishDelivery'
import { getDishSprite } from './dishSprites'
import { drawScene } from './drawScene'
import { playCheer, playFailure, playQuery } from './chefActions'
import { Timeline } from './motion'
import { Particles } from './Particles'
import type { PixelPainter } from './PixelPainter'
import { planQueryAnimation } from './queryAnimation'
import type { SceneEventMap, SceneTable } from './sceneEvents'
import {
  createSceneState,
  createTable,
  getPatienceFill,
  getTableX,
  type SceneState,
  type TableState,
} from './sceneState'
import { SceneStage } from './SceneStage'
import { applyStockChanges } from './stockActions'

interface ChefTask {
  /** Uma consulta nova passa na frente das reações antigas, mas nunca de uma entrega. */
  canSkip: boolean
  play: () => Promise<void>
}

/** Transforma os eventos do jogo em animações. Não conhece o Phaser: só avança o tempo e desenha. */
export class KitchenDirector {
  readonly state: SceneState
  private latestTables: SceneTable[]
  private readonly particles = new Particles()
  private readonly timeline = new Timeline()
  private readonly stage: SceneStage
  private delivery: SceneStage
  private chefTasks: ChefTask[] = []
  private isChefBusy = false
  /** Clientes que só passam a comer quando o garçom chegar. */
  private deliveryQueue: number[] = []
  private isDelivering = false

  constructor(day: number, tables: SceneTable[], isStill: boolean) {
    this.latestTables = tables
    this.state = createSceneState(day, tables, isStill)
    this.stage = new SceneStage(this.state, this.timeline, this.particles)
    this.delivery = this.createDelivery()
    if (!isStill) {
      this.playEntrance()
    }
  }

  advance(seconds: number): void {
    this.state.clock.time += seconds
    this.timeline.advance(seconds)
    this.delivery.timeline.advance(seconds)
    this.particles.advance(seconds)
  }

  draw(painter: PixelPainter, visibleWidth: number): void {
    drawScene(painter, this.state, this.particles, visibleWidth)
  }

  playCommand(query: SceneEventMap['queryExecuted']): void {
    const animation = planQueryAnimation(query)
    if (this.state.clock.isStill) {
      if ('changes' in animation) {
        applyStockChanges(this.state, animation.changes)
      }
      return
    }
    this.chefTasks = this.chefTasks.filter(({ canSkip }) => !canSkip)
    this.addChefTask({ canSkip: true, play: () => playQuery(this.stage, animation) })
  }

  playFailure(): void {
    this.addChefTask({ canSkip: true, play: () => playFailure(this.stage) })
  }

  playSuccess(servedCustomerIds: number[]): void {
    if (this.state.clock.isStill) {
      return
    }
    this.deliveryQueue.push(...servedCustomerIds)
    this.addChefTask({
      canSkip: false,
      play: () => playCheer(this.stage, () => void this.deliverDishes()),
    })
  }

  syncTables(tables: SceneTable[]): void {
    this.latestTables = tables
    const hasNewCustomer = this.state.tables.some(
      ({ customerId }, seat) => tables.at(seat)?.customerId !== customerId,
    )
    if (hasNewCustomer) {
      this.cancelDeliveries()
    }
    this.state.tables = tables.map((data, seat) => {
      const table = this.state.tables.at(seat)
      return table?.customerId === data.customerId
        ? this.updateTable(table, data)
        : this.seatCustomer(data, seat)
    })
  }

  private playEntrance(): void {
    this.state.entrance = 0
    void this.timeline.animate(this.state, { entrance: 1 }, 0.9, 'out')
    this.state.tables.forEach((table, index) => {
      table.scale = 0
      void this.timeline.animate(table, { scale: 1 }, 0.7, 'spring', 0.3 + index * 0.09)
    })
  }

  // --- Mesas

  private seatCustomer(data: SceneTable, seat: number): TableState {
    const table = createTable(data, getTableX(this.state.day, seat))
    if (!this.state.clock.isStill) {
      table.scale = 0
      void this.timeline.animate(table, { scale: 1 }, 0.7, 'spring')
    }
    return table
  }

  private updateTable(table: TableState, data: SceneTable): TableState {
    if (this.deliveryQueue.includes(table.customerId)) {
      return table
    }
    const hasNewMood = table.data.mood !== data.mood
    table.data = data
    if (this.state.clock.isStill) {
      return Object.assign(table, createTable(data, table.x))
    }
    if (!hasNewMood) {
      table.patience = getPatienceFill(data)
      return table
    }

    const redness = data.mood === 'angry' ? 1 : 0
    table.guests.forEach((guest) => void this.timeline.animate(guest, { redness }, 0.4))
    void this.timeline.animate(table, { patience: getPatienceFill(data) }, 0.6, 'out')
    if (data.mood === 'eating' && data.dish !== null) {
      table.plate = getDishSprite(data.dish)
      void this.timeline.animate(table, { orderScale: 0 }, 0.25, 'in')
      void this.timeline.animate(table, { ratingScale: 1 }, 0.45, 'back', 0.25)
    }
    return table
  }

  // --- Chef

  /** As animações esperam a vez: primeiro o comando, depois a reação ao resultado. */
  private addChefTask(task: ChefTask): void {
    if (this.state.clock.isStill) {
      return
    }
    this.chefTasks.push(task)
    if (!this.isChefBusy) {
      void this.runChefTasks()
    }
  }

  private async runChefTasks(): Promise<void> {
    this.isChefBusy = true
    for (let task = this.chefTasks.shift(); task; task = this.chefTasks.shift()) {
      await task.play()
    }
    this.isChefBusy = false
  }

  // --- Garçom

  /** A entrega tem uma linha do tempo só dela, para poder ser cancelada inteira. */
  private createDelivery(): SceneStage {
    return new SceneStage(this.state, new Timeline(), this.particles)
  }

  private async deliverDishes(): Promise<void> {
    if (this.isDelivering) {
      return
    }
    this.isDelivering = true
    while (this.deliveryQueue.length > 0) {
      const customerId = this.deliveryQueue[0]
      const table = this.state.tables.find((other) => other.customerId === customerId)
      if (table === undefined || table.data.dish === null) {
        this.deliveryQueue.shift()
        continue
      }
      await deliverDish(this.delivery, table, getDishSprite(table.data.dish), () => {
        this.deliveryQueue.shift()
        this.syncTables(this.latestTables)
      })
    }
    this.isDelivering = false
  }

  /** O jogador seguiu para a próxima missão antes de o garçom terminar. */
  private cancelDeliveries(): void {
    const { day, clock, tables } = this.state
    this.deliveryQueue = []
    this.isDelivering = false
    this.delivery.clearItems()
    this.delivery = this.createDelivery()
    this.state.waiter = createSceneState(day, [], clock.isStill).waiter
    for (const table of tables) {
      table.plateSquash = 0
      table.guests.forEach((guest) => Object.assign(guest, { isHappy: false, hop: 0, squash: 0 }))
    }
  }
}
