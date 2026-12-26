import { FOOD_ART, type FoodName } from '../art/foods'
import type { Timeline } from './motion'
import type { Particles } from './Particles'
import { POT_POSITION } from './sceneLayout'
import { RESTING_HANDS, type FlyingItem, type Jumper, type SceneState } from './sceneState'

type Hands = typeof RESTING_HANDS

/** O que as coreografias usam para mexer na cena: o estado, o tempo e os gestos comuns. */
export class SceneStage {
  readonly state: SceneState
  readonly timeline: Timeline
  readonly particles: Particles
  private items: FlyingItem[] = []

  constructor(state: SceneState, timeline: Timeline, particles: Particles) {
    this.state = state
    this.timeline = timeline
    this.particles = particles
  }

  addItem(look: FlyingItem['look'], x: number, y: number, scale = 0): FlyingItem {
    const item: FlyingItem = { look, x, y, lift: 0, scale }
    this.state.items.push(item)
    this.items.push(item)
    return item
  }

  addFood(food: FoodName, x: number, y: number, scale = 0): FlyingItem {
    return this.addItem({ type: 'art', art: FOOD_ART[food] }, x, y, scale)
  }

  removeItem(item: FlyingItem): void {
    this.state.items = this.state.items.filter((other) => other !== item)
    this.items = this.items.filter((other) => other !== item)
  }

  /** Tira da cena só os itens criados aqui. */
  clearItems(): void {
    this.items.forEach((item) => this.removeItem(item))
  }

  /** Lança um item em arco. */
  async toss(
    item: FlyingItem,
    x: number,
    y: number,
    { height = 20, duration = 0.55 } = {},
  ): Promise<void> {
    void this.riseAndFall(item, height, duration)
    await this.timeline.animate(item, { x, y }, duration, 'linear')
  }

  private async riseAndFall(item: FlyingItem, height: number, duration: number): Promise<void> {
    await this.timeline.animate(item, { lift: height }, duration / 2, 'out')
    await this.timeline.animate(item, { lift: 0 }, duration / 2, 'in')
  }

  /** Agacha, estica no ar e amassa ao cair. */
  async jump(jumper: Jumper, height: number, duration = 0.34): Promise<void> {
    await this.timeline.animate(jumper, { squash: 0.12 }, 0.1, 'out')
    void this.timeline.animate(jumper, { squash: -0.08 }, 0.1, 'out')
    await this.timeline.animate(jumper, { hop: height }, duration / 2, 'out')
    await this.timeline.animate(jumper, { hop: 0 }, duration / 2, 'in')
    jumper.squash = 0.16
    void this.timeline.animate(jumper, { squash: 0 }, 0.5, 'spring')
  }

  moveHands(hands: Partial<Hands>, duration = 0.3): Promise<void> {
    return this.timeline.animate(this.state.chef, hands, duration, 'back')
  }

  restHands(): Promise<void> {
    return this.timeline.animate(this.state.chef, { ...RESTING_HANDS, look: 0 }, 0.35)
  }

  shakePot(): void {
    this.state.potSquash = 0.16
    void this.timeline.animate(this.state, { potSquash: 0 }, 0.6, 'spring')
    this.particles.burst(POT_POSITION.x, POT_POSITION.y - 12, {
      count: 5,
      colors: ['#fff7ea'],
      speed: 14,
      gravity: -20,
    })
  }
}
