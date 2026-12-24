import Phaser from 'phaser'
import {
  createArtAnimations,
  getFrame,
  preloadArt,
  type SpriteManifest,
} from '../game/scene/artAssets'
import {
  CHARACTER_ORIGIN,
  CHEF_POSITION,
  COUNTER_DISH_POSITION,
  DEPTH,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  SEAT_OFFSET_X,
  STATUS_Y,
  TABLE_CENTERS_X,
  TABLE_DISH_Y,
  TABLE_FLOOR_Y,
  WAITER_FLOOR_Y,
  WAITER_REACH_X,
  WAITER_START_X,
} from '../game/scene/sceneLayout'
import '../styles/global.css'
import './artDemo.css'
import { showConceptArt } from './conceptArt'
import { startSpriteGallery } from './spriteGallery'

type CustomerMood = 'calm' | 'waiting' | 'angry' | 'eating'

interface TableSetup {
  customers: number[]
  mood: CustomerMood
  patience: number
  dish: string
}

const SCENE_ZOOM = 3
const WALK_DURATION_MS = 1800
const SERVE_DURATION_MS = 500
const DELIVERY_TABLE_INDEX = 2
/** Do pé do garçom até o centro do prato na bandeja. */
const TRAY_OFFSET = { x: 5, y: -30 }
const DAYS_WITH_TABLES = [1, 2, 4]

const CHEF_ACTIONS = [
  { label: 'SELECT', animation: 'select' },
  { label: 'INSERT', animation: 'insert' },
  { label: 'UPDATE', animation: 'update' },
  { label: 'DELETE', animation: 'delete' },
  { label: 'JOIN', animation: 'join' },
  { label: 'Erro', animation: 'error' },
  { label: 'Acerto', animation: 'success' },
]

const TABLES: TableSetup[] = [
  { customers: [1, 4], mood: 'eating', patience: 0.95, dish: 'shrimp-moqueca' },
  { customers: [2], mood: 'waiting', patience: 0.55, dish: 'craft-burger' },
  { customers: [3, 5], mood: 'angry', patience: 0.2, dish: 'caprese-salad' },
  { customers: [6, 7], mood: 'calm', patience: 0.9, dish: 'lime-juice' },
]

class ArtDemoScene extends Phaser.Scene {
  private day = 2
  private isDelivering = false
  private manifest!: SpriteManifest
  private chef!: Phaser.GameObjects.Sprite
  private waiter!: Phaser.GameObjects.Sprite
  private counterDish!: Phaser.GameObjects.Image
  private customersByTable: Phaser.GameObjects.Sprite[][] = []
  private statusByTable: Phaser.GameObjects.Image[][] = []

  init(data: { day?: number }) {
    this.day = data.day ?? 2
    this.isDelivering = false
    this.customersByTable = []
    this.statusByTable = []
  }

  preload() {
    preloadArt(this, this.day)
  }

  create() {
    this.manifest = createArtAnimations(this)
    this.add.image(0, 0, `day-${this.day}-background`).setOrigin(0).setDepth(DEPTH.background)
    this.add.image(0, 0, `day-${this.day}-counter`).setOrigin(0).setDepth(DEPTH.counter)

    this.chef = this.addCharacter('chef', CHEF_POSITION.x, CHEF_POSITION.y, DEPTH.chef)
    this.chef.play('chef/idle')

    if (!DAYS_WITH_TABLES.includes(this.day)) {
      this.addCharacter('supplier', 368, 152, DEPTH.customer).play('supplier/deliver')
      return
    }

    // No quiosque só cabem duas mesas, por causa da placa do cardápio.
    const tables = this.day === 1 ? TABLES.slice(0, 2) : TABLES
    tables.forEach((table, index) => this.addTable(table, index))

    this.waiter = this.addCharacter('waiter', WAITER_START_X, WAITER_FLOOR_Y, DEPTH.waiter)
    this.waiter.play('waiter/idle')
    this.counterDish = this.addFrame(
      'dishes',
      TABLES[DELIVERY_TABLE_INDEX].dish,
      COUNTER_DISH_POSITION.x,
      COUNTER_DISH_POSITION.y,
      DEPTH.counterDish,
    )
  }

  playChefAction(animation: string) {
    this.chef.play(`chef/${animation}`)
    this.chef.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.chef.play('chef/idle'))
  }

  deliverDish() {
    const customers = this.customersByTable[DELIVERY_TABLE_INDEX]
    if (this.isDelivering || !customers) {
      return
    }
    this.isDelivering = true
    this.counterDish.setVisible(false)

    const { dish } = TABLES[DELIVERY_TABLE_INDEX]
    const tableX = TABLE_CENTERS_X[DELIVERY_TABLE_INDEX]
    const trayDish = this.addFrame('dishes-small', dish, 0, 0, DEPTH.tray)
    const moveDishWithWaiter = () =>
      trayDish.setPosition(this.waiter.x + TRAY_OFFSET.x, this.waiter.y + TRAY_OFFSET.y)
    moveDishWithWaiter()

    this.waiter.play('waiter/carry')
    this.tweens.add({
      targets: this.waiter,
      x: tableX - WAITER_REACH_X,
      duration: WALK_DURATION_MS,
      onUpdate: moveDishWithWaiter,
      onComplete: () => {
        this.waiter.play('waiter/deliver')
        this.tweens.add({
          targets: trayDish,
          x: tableX,
          y: TABLE_DISH_Y,
          duration: SERVE_DURATION_MS,
          onComplete: () => {
            trayDish.setDepth(DEPTH.tableDish)
            this.serveCustomers(customers)
            this.walkWaiterBack()
          },
        })
      },
    })
  }

  private serveCustomers(customers: Phaser.GameObjects.Sprite[]) {
    customers.forEach((customer) => customer.play(`${customer.texture.key}/served`))
    this.showStatus(DELIVERY_TABLE_INDEX, 'eating', 1)
    this.time.delayedCall(WALK_DURATION_MS, () =>
      customers.forEach((customer) => customer.play(`${customer.texture.key}/eating`)),
    )
  }

  private walkWaiterBack() {
    this.waiter.setFlipX(true).play('waiter/return')
    this.tweens.add({
      targets: this.waiter,
      x: WAITER_START_X,
      duration: WALK_DURATION_MS,
      onComplete: () => this.waiter.setFlipX(false).play('waiter/idle'),
    })
  }

  private addTable({ customers, mood, patience, dish }: TableSetup, index: number) {
    const x = TABLE_CENTERS_X[index]
    this.customersByTable[index] = customers.map((customer, seat) => {
      const isRightSeat = seat === 1
      const seatX = x + (isRightSeat ? SEAT_OFFSET_X : -SEAT_OFFSET_X)
      const sheet = `seated-customer-${customer}`
      return this.addCharacter(sheet, seatX, TABLE_FLOOR_Y, DEPTH.customer)
        .setFlipX(isRightSeat)
        .play(`${sheet}/${mood}`)
    })
    if (customers.length === 1) {
      this.addCharacter('empty-chair', x + SEAT_OFFSET_X, TABLE_FLOOR_Y, DEPTH.customer)
    }

    this.addFrame('tables', `day-${this.day}`, x, TABLE_FLOOR_Y - 12, DEPTH.table)
    this.addFrame('table-numbers', `table-${index + 1}`, x, TABLE_FLOOR_Y - 13, DEPTH.table)
    if (mood === 'eating') {
      this.addFrame('dishes-small', dish, x, TABLE_DISH_Y, DEPTH.tableDish)
    }
    this.showStatus(index, mood, patience, dish)
  }

  /** O pedido só aparece enquanto o cliente espera; quem está comendo já recebeu o prato. */
  private showStatus(index: number, mood: CustomerMood, patience: number, dish?: string) {
    this.statusByTable[index]?.forEach((image) => image.destroy())
    const x = TABLE_CENTERS_X[index]
    const bar = this.addFrame('patience-bars', mood, x + 6, STATUS_Y, DEPTH.status)
    bar.setCrop(0, 0, Math.round(bar.width * patience), bar.height)
    const images = [
      this.addFrame('patience-faces', mood, x - 17, STATUS_Y, DEPTH.status),
      this.addFrame('patience-bars', 'track', x + 6, STATUS_Y, DEPTH.status).setBelow(bar),
      bar,
    ]
    if (dish && mood !== 'eating') {
      const bubble = index === DELIVERY_TABLE_INDEX ? 'vip' : 'normal'
      images.push(
        this.addFrame('order-bubbles', bubble, x, STATUS_Y - 17, DEPTH.status),
        this.addFrame('order-icons', dish, x, STATUS_Y - 19, DEPTH.status),
      )
    }
    this.statusByTable[index] = images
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

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'scene',
  width: SCENE_WIDTH,
  height: SCENE_HEIGHT,
  zoom: SCENE_ZOOM,
  pixelArt: true,
  scene: ArtDemoScene,
})

function getDemoScene() {
  return game.scene.getScene<ArtDemoScene>('default')
}

function addButton(containerId: string, label: string, onClick: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pixel-button'
  button.textContent = label
  button.addEventListener('click', onClick)
  document.getElementById(containerId)?.append(button)
}

for (const day of [1, 2, 3, 4]) {
  addButton('day-buttons', `Dia ${day}`, () => getDemoScene().scene.restart({ day }))
}
for (const { label, animation } of CHEF_ACTIONS) {
  addButton('chef-buttons', label, () => getDemoScene().playChefAction(animation))
}
document
  .getElementById('deliver-button')
  ?.addEventListener('click', () => getDemoScene().deliverDish())

const sheetButtons = document.getElementById('sheet-buttons')
const gallery = document.getElementById('sprite-gallery')
if (sheetButtons !== null && gallery !== null) {
  startSpriteGallery(sheetButtons, gallery).catch(() => {
    gallery.textContent = 'Não foi possível ler o sprites.json. Confira se ele é um JSON válido.'
  })
}

const conceptArt = document.getElementById('concept-art')
if (conceptArt !== null) {
  showConceptArt(conceptArt)
}
