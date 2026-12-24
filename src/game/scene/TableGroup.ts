import type { GameObjects, Scene } from 'phaser'
import { getFrame, type SpriteManifest } from './artAssets'
import { getDishSprite } from './dishSprites'
import type { SceneTable } from './sceneEvents'
import {
  CHARACTER_ORIGIN,
  DEPTH,
  SEAT_OFFSET_X,
  STATUS_Y,
  TABLE_DISH_Y,
  TABLE_FLOOR_Y,
} from './sceneLayout'

const CUSTOMER_LOOKS = 7
const FADE_DURATION_MS = 350
/** Uma ponta da barra continua visível, para a cor de irritado aparecer. */
const MIN_BAR_FILL = 0.12

/** Uma mesa da cena: clientes, móveis, prato servido e a barra de paciência com o pedido. */
export class TableGroup {
  readonly customerId: number
  readonly x: number
  private readonly scene: Scene
  private readonly manifest: SpriteManifest
  private data: SceneTable
  private readonly furniture: GameObjects.Image[] = []
  private readonly customers: GameObjects.Sprite[] = []
  private status: GameObjects.Image[] = []
  private servedDish: GameObjects.Image | null = null

  constructor(scene: Scene, manifest: SpriteManifest, day: number, x: number, data: SceneTable) {
    this.scene = scene
    this.manifest = manifest
    this.x = x
    this.customerId = data.customerId
    this.data = data
    this.sitCustomers()
    this.furniture.push(
      this.addFrame('tables', `day-${day}`, x, TABLE_FLOOR_Y - 12, DEPTH.table),
      this.addFrame('table-numbers', `table-${data.table}`, x, TABLE_FLOOR_Y - 13, DEPTH.table),
    )
    this.applyMood()
  }

  update(data: SceneTable): void {
    const hasNewMood = data.mood !== this.data.mood
    this.data = data
    if (hasNewMood) {
      this.applyMood()
    } else {
      this.drawStatus()
    }
  }

  celebrate(): void {
    this.customers.forEach((customer) => customer.play(`${customer.texture.key}/served`))
  }

  eat(): void {
    this.customers.forEach((customer) => customer.play(`${customer.texture.key}/eating`))
  }

  fadeIn(): void {
    const images = this.allImages()
    images.forEach((image) => image.setAlpha(0))
    this.scene.tweens.add({ targets: images, alpha: 1, duration: FADE_DURATION_MS })
  }

  destroy(): void {
    this.allImages().forEach((image) => image.destroy())
  }

  private allImages(): GameObjects.Image[] {
    const dish = this.servedDish === null ? [] : [this.servedDish]
    return [...this.furniture, ...this.customers, ...this.status, ...dish]
  }

  private sitCustomers(): void {
    const hasCompany = this.data.people > 1
    const firstLook = (this.data.customerId * 2) % CUSTOMER_LOOKS
    this.customers.push(this.addCustomer(firstLook + 1, false))
    if (hasCompany) {
      this.customers.push(this.addCustomer(((firstLook + 3) % CUSTOMER_LOOKS) + 1, true))
      return
    }
    this.furniture.push(
      this.scene.add
        .image(this.x + SEAT_OFFSET_X, TABLE_FLOOR_Y, 'empty-chair')
        .setOrigin(CHARACTER_ORIGIN.x, CHARACTER_ORIGIN.y)
        .setDepth(DEPTH.customer),
    )
  }

  private addCustomer(look: number, isRightSeat: boolean): GameObjects.Sprite {
    const seatX = this.x + (isRightSeat ? SEAT_OFFSET_X : -SEAT_OFFSET_X)
    return this.scene.add
      .sprite(seatX, TABLE_FLOOR_Y, `seated-customer-${look}`)
      .setOrigin(CHARACTER_ORIGIN.x, CHARACTER_ORIGIN.y)
      .setDepth(DEPTH.customer)
      .setFlipX(isRightSeat)
  }

  private applyMood(): void {
    const { mood, dish } = this.data
    this.customers.forEach((customer) => customer.play(`${customer.texture.key}/${mood}`))
    if (mood === 'eating' && dish !== null && this.servedDish === null) {
      this.servedDish = this.addFrame(
        'dishes-small',
        getDishSprite(dish),
        this.x,
        TABLE_DISH_Y,
        DEPTH.tableDish,
      )
    }
    this.drawStatus()
  }

  private drawStatus(): void {
    this.status.forEach((image) => image.destroy())
    const { mood, patienceLeft, dish, isVip, rating } = this.data
    const fill = mood === 'eating' ? 1 : Math.max(patienceLeft, MIN_BAR_FILL)

    const track = this.addFrame('patience-bars', 'track', this.x + 6, STATUS_Y, DEPTH.status)
    const bar = this.addFrame('patience-bars', mood, this.x + 6, STATUS_Y, DEPTH.status)
    bar.setCrop(0, 0, Math.round(bar.width * fill), bar.height)
    this.status = [
      this.addFrame('patience-faces', mood, this.x - 17, STATUS_Y, DEPTH.status),
      track,
      bar,
    ]

    if (mood !== 'eating' && dish !== null) {
      this.status.push(
        this.addFrame(
          'order-bubbles',
          isVip ? 'vip' : 'normal',
          this.x,
          STATUS_Y - 17,
          DEPTH.status,
        ),
        this.addFrame('order-icons', getDishSprite(dish), this.x, STATUS_Y - 19, DEPTH.status),
      )
    } else if (rating !== null) {
      this.drawRating(rating)
    }
  }

  private drawRating(rating: number): void {
    if (rating === 0) {
      this.status.push(this.addFrame('ui-icons', 'star-empty', this.x, STATUS_Y - 17, DEPTH.status))
      return
    }
    this.status.push(
      this.addFrame('ui-icons', 'star-full', this.x - 5, STATUS_Y - 17, DEPTH.status),
      this.addFrame('table-numbers', `table-${rating}`, this.x + 9, STATUS_Y - 16, DEPTH.status),
    )
  }

  private addFrame(sheet: string, name: string, x: number, y: number, depth: number) {
    return this.scene.add.image(x, y, sheet, getFrame(this.manifest, sheet, name)).setDepth(depth)
  }
}
