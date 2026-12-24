import Phaser from 'phaser'
import type { SqlCommand } from '../engine/commandDetector'
import {
  burstDust,
  burstSparkles,
  createEffectTexture,
  prefersReducedMotion,
  squashAndStretch,
} from './animations'
import { createArtAnimations, getFrame, preloadArt, type SpriteManifest } from './artAssets'
import { getDishSprite } from './dishSprites'
import { sceneEvents, type SceneTable } from './sceneEvents'
import {
  CHARACTER_ORIGIN,
  CHEF_POSITION,
  COUNTER_DISH_POSITION,
  DEPTH,
  FRIDGE_GLOW_POSITION,
  FRIDGE_POSITION,
  KIOSK_TABLE_CENTERS_X,
  SUPPLIER_POSITION,
  TABLE_CENTERS_X,
  TABLE_DISH_Y,
  TRASH_POSITION,
  WAITER_FLOOR_Y,
  WAITER_REACH_X,
  WAITER_START_X,
} from './sceneLayout'
import { TableGroup } from './TableGroup'

const KIOSK_DAY = 1
const SUPPLIER_DAY = 3
const WAITER_SPEED_PX_PER_MS = 0.13
const SERVE_DURATION_MS = 450
const CELEBRATION_MS = 1400
const SUPPLIER_DELIVERY_MS = 2600
/** Do pé do garçom até o centro do prato na bandeja. */
const TRAY_OFFSET = { x: 5, y: -30 }

export class KitchenScene extends Phaser.Scene {
  private manifest!: SpriteManifest
  private chef!: Phaser.GameObjects.Sprite
  private waiter: Phaser.GameObjects.Sprite | null = null
  private supplier: Phaser.GameObjects.Sprite | null = null
  private tables: SceneTable[]
  private groups: TableGroup[] = []
  private readonly chefQueue: (() => void)[] = []
  private isChefBusy = false
  private deliveryQueue: number[] = []
  private isDelivering = false
  private trayDish: Phaser.GameObjects.Image | null = null
  private readonly isStill = prefersReducedMotion()
  private readonly day: number

  constructor(day: number, initialTables: SceneTable[]) {
    super('KitchenScene')
    this.day = day
    this.tables = initialTables
  }

  preload() {
    preloadArt(this, this.day)
  }

  create() {
    this.manifest = createArtAnimations(this)
    createEffectTexture(this)
    if (this.isStill) {
      this.anims.pauseAll()
    }

    this.add.image(0, 0, `day-${this.day}-background`).setOrigin(0).setDepth(DEPTH.background)
    this.add.image(0, 0, `day-${this.day}-counter`).setOrigin(0).setDepth(DEPTH.counter)
    this.chef = this.addCharacter('chef', CHEF_POSITION.x, CHEF_POSITION.y, DEPTH.chef)
    this.chef.play('chef/idle')

    if (this.day === SUPPLIER_DAY) {
      const { x, y } = SUPPLIER_POSITION
      this.supplier = this.addCharacter('supplier', x, y, DEPTH.customer).play('supplier/idle')
    } else {
      this.waiter = this.addCharacter('waiter', WAITER_START_X, WAITER_FLOOR_Y, DEPTH.waiter)
      this.waiter.play('waiter/idle')
    }

    this.syncTables()
    this.listenToGame()
  }

  private listenToGame() {
    const subscriptions = [
      sceneEvents.on('queryExecuted', ({ command }) => this.playCommand(command)),
      sceneEvents.on('queryFailed', () => this.playFailure()),
      sceneEvents.on('missionCompleted', ({ servedCustomerIds }) =>
        this.playSuccess(servedCustomerIds),
      ),
      sceneEvents.on('tablesChanged', ({ tables }) => {
        this.tables = tables
        this.syncTables()
      }),
    ]
    this.events.once(Phaser.Scenes.Events.DESTROY, () =>
      subscriptions.forEach((unsubscribe) => unsubscribe()),
    )
  }

  // --- Mesas

  private syncTables() {
    const centers = this.day === KIOSK_DAY ? KIOSK_TABLE_CENTERS_X : TABLE_CENTERS_X
    if (this.tables.some(({ customerId }, seat) => this.isSeatTaken(seat, customerId))) {
      this.cancelDeliveries()
    }

    this.tables.forEach((table, seat) => {
      const group = this.groups.at(seat)
      if (group?.customerId === table.customerId) {
        // Quem ainda espera o garçom só passa a comer quando o prato chega.
        if (!this.deliveryQueue.includes(table.customerId)) {
          group.update(table)
        }
        return
      }
      group?.destroy()
      const newGroup = new TableGroup(this, this.manifest, this.day, centers[seat], table)
      this.groups[seat] = newGroup
      if (group !== undefined && !this.isStill) {
        newGroup.fadeIn()
      }
    })
  }

  private isSeatTaken(seat: number, customerId: number): boolean {
    const group = this.groups.at(seat)
    return group !== undefined && group.customerId !== customerId
  }

  // --- Chef

  private playCommand(command: SqlCommand) {
    this.queueChefAnimation(command, () => {
      if (command === 'select') {
        this.openFridge()
      } else if (command === 'delete') {
        this.showTrash()
      } else if (command === 'insert') {
        this.receiveDelivery()
      } else {
        burstSparkles(this, CHEF_POSITION.x, CHEF_POSITION.y - 40)
      }
    })
  }

  private playFailure() {
    this.queueChefAnimation('error', () => this.cameras.main.shake(180, 0.004))
  }

  private playSuccess(servedCustomerIds: number[]) {
    this.deliveryQueue = servedCustomerIds.filter((id) =>
      this.groups.some(({ customerId }) => customerId === id),
    )
    this.queueChefAnimation('success', () => {
      squashAndStretch(this, this.chef)
      burstSparkles(this, CHEF_POSITION.x, CHEF_POSITION.y - 45)
      this.deliverNextDish()
    })
    if (this.isStill) {
      this.deliveryQueue = []
      this.syncTables()
    }
  }

  /** As animações esperam a vez: primeiro o comando, depois a reação ao resultado. */
  private queueChefAnimation(name: string, onStart: () => void) {
    if (this.isStill) {
      return
    }
    this.chefQueue.push(() => {
      this.chef.play(`chef/${name}`)
      this.chef.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.playNextInQueue())
      onStart()
    })
    if (!this.isChefBusy) {
      this.playNextInQueue()
    }
  }

  private playNextInQueue() {
    const playNext = this.chefQueue.shift()
    this.isChefBusy = playNext !== undefined
    if (playNext === undefined) {
      this.chef.play('chef/idle')
    } else {
      playNext()
    }
  }

  private openFridge() {
    const fridge = this.add
      .sprite(FRIDGE_POSITION.x, FRIDGE_POSITION.y, 'kitchen-objects')
      .setOrigin(0)
      .setDepth(DEPTH.fridge)
      .play('kitchen-objects/fridge-open')
    this.time.delayedCall(350, () =>
      burstSparkles(this, FRIDGE_GLOW_POSITION.x, FRIDGE_GLOW_POSITION.y),
    )
    this.time.delayedCall(1300, () => fridge.destroy())
  }

  private showTrash() {
    const { x, hiddenY, visibleY } = TRASH_POSITION
    const trash = this.add
      .sprite(x, hiddenY, 'kitchen-objects')
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.trash)
      .play('kitchen-objects/trash-delete')
    this.tweens.chain({
      targets: trash,
      tweens: [
        { y: visibleY, duration: 200, ease: 'Back.easeOut' },
        { y: hiddenY, duration: 200, delay: 700, ease: 'Quad.easeIn' },
      ],
      onComplete: () => trash.destroy(),
    })
    this.time.delayedCall(650, () => burstDust(this, x, visibleY - 38))
  }

  private receiveDelivery() {
    this.supplier?.play('supplier/deliver')
    this.time.delayedCall(SUPPLIER_DELIVERY_MS, () => this.supplier?.play('supplier/idle'))
  }

  // --- Garçom

  private deliverNextDish() {
    const group = this.groups.find(({ customerId }) => customerId === this.deliveryQueue[0])
    const dish = this.tables.find(({ customerId }) => customerId === group?.customerId)?.dish
    if (this.waiter === null || group === undefined || !dish) {
      this.isDelivering = false
      return
    }
    if (this.isDelivering) {
      return
    }
    this.isDelivering = true

    const waiter = this.waiter
    const { x, y } = COUNTER_DISH_POSITION
    const trayDish = this.addFrame('dishes', getDishSprite(dish), x, y, DEPTH.counterDish)
    this.trayDish = trayDish
    this.tweens.add({
      targets: trayDish,
      scale: { from: 0, to: 1 },
      duration: 250,
      ease: 'Back.easeOut',
      onComplete: () => {
        trayDish
          .setTexture('dishes-small', getFrame(this.manifest, 'dishes-small', getDishSprite(dish)))
          .setDepth(DEPTH.tray)
        this.carryDish(waiter, trayDish, group)
      },
    })
  }

  private carryDish(
    waiter: Phaser.GameObjects.Sprite,
    trayDish: Phaser.GameObjects.Image,
    group: TableGroup,
  ) {
    const followWaiter = () =>
      trayDish.setPosition(waiter.x + TRAY_OFFSET.x, waiter.y + TRAY_OFFSET.y)
    followWaiter()
    waiter.setFlipX(false).play('waiter/carry')
    this.walkWaiter(waiter, group.x - WAITER_REACH_X, followWaiter, () => {
      waiter.play('waiter/deliver')
      this.tweens.add({
        targets: trayDish,
        x: group.x,
        y: TABLE_DISH_Y,
        duration: SERVE_DURATION_MS,
        ease: 'Quad.easeOut',
        onComplete: () => this.finishDelivery(waiter, group),
      })
    })
  }

  private finishDelivery(waiter: Phaser.GameObjects.Sprite, group: TableGroup) {
    this.clearTray()
    this.deliveryQueue.shift()
    this.syncTables()
    group.celebrate()
    this.time.delayedCall(CELEBRATION_MS, () => {
      if (this.groups.includes(group)) {
        group.eat()
      }
    })

    waiter.setFlipX(true).play('waiter/return')
    this.walkWaiter(waiter, WAITER_START_X, undefined, () => {
      waiter.setFlipX(false).play('waiter/idle')
      this.isDelivering = false
      this.deliverNextDish()
    })
  }

  private walkWaiter(
    waiter: Phaser.GameObjects.Sprite,
    x: number,
    onUpdate: (() => void) | undefined,
    onComplete: () => void,
  ) {
    this.tweens.add({
      targets: waiter,
      x,
      duration: Math.abs(x - waiter.x) / WAITER_SPEED_PX_PER_MS,
      onUpdate,
      onComplete,
    })
  }

  /** O jogador seguiu para a próxima missão antes de o garçom terminar. */
  private cancelDeliveries() {
    this.deliveryQueue = []
    this.isDelivering = false
    if (this.trayDish !== null) {
      this.tweens.killTweensOf(this.trayDish)
      this.clearTray()
    }
    if (this.waiter !== null) {
      this.tweens.killTweensOf(this.waiter)
      this.waiter.setPosition(WAITER_START_X, WAITER_FLOOR_Y).setFlipX(false).play('waiter/idle')
    }
  }

  private clearTray() {
    this.trayDish?.destroy()
    this.trayDish = null
  }

  private addCharacter(sheet: string, x: number, y: number, depth: number) {
    return this.add
      .sprite(x, y, sheet)
      .setOrigin(CHARACTER_ORIGIN.x, CHARACTER_ORIGIN.y)
      .setDepth(depth)
  }

  private addFrame(sheet: string, name: string, x: number, y: number, depth: number) {
    return this.add.image(x, y, sheet, getFrame(this.manifest, sheet, name)).setDepth(depth)
  }
}
