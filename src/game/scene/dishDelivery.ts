import { DISH_ART, type DishName } from '../art/dishes'
import {
  COUNTER_DISH_POSITION,
  POT_POSITION,
  TABLE_TOP_Y,
  TRAY_POSITION,
  WAITER_REACH_X,
  WAITER_START_X,
} from './sceneLayout'
import type { TableState } from './sceneState'
import type { SceneStage } from './SceneStage'

const WALK_SPEED = 95
const WALK_START_SECONDS = 0.35
/** Pixels andados por radiano do passo. */
const STRIDE = 4

/** Da panela para a mesa. `onServed` roda no instante em que o prato encosta nela. */
export async function deliverDish(
  stage: SceneStage,
  table: TableState,
  dish: DishName,
  onServed: () => void,
): Promise<void> {
  const { timeline } = stage
  const { waiter } = stage.state
  const plate = stage.addItem({ type: 'art', art: DISH_ART[dish] }, POT_POSITION.x, 60, 0.4)
  stage.shakePot()
  void timeline.animate(plate, { scale: 1 }, 0.3, 'back')
  await stage.toss(plate, COUNTER_DISH_POSITION.x, COUNTER_DISH_POSITION.y, { height: 16 })
  await timeline.animate(waiter, { armLift: 1 }, 0.25, 'back')
  await stage.toss(plate, TRAY_POSITION.x, TRAY_POSITION.y, { height: 8, duration: 0.35 })
  stage.removeItem(plate)
  waiter.dish = dish
  waiter.squash = 0.1
  void timeline.animate(waiter, { squash: 0 }, 0.4, 'spring')

  await walkWaiter(stage, table.x - WAITER_REACH_X)
  await timeline.animate(waiter, { reach: 1 }, 0.22, 'back')
  waiter.dish = null
  const served = stage.addItem({ type: 'art', art: DISH_ART[dish] }, table.x - 1, 86, 1)
  await stage.toss(served, table.x, TABLE_TOP_Y, { height: 9, duration: 0.35 })
  stage.removeItem(served)
  onServed()

  await celebrate(stage, table)
  await walkWaiter(stage, WAITER_START_X)
  waiter.direction = 1
}

async function celebrate(stage: SceneStage, table: TableState): Promise<void> {
  const { timeline } = stage
  const { waiter } = stage.state
  table.plateSquash = 0.25
  void timeline.animate(table, { plateSquash: 0 }, 0.5, 'spring')
  stage.particles.burst(table.x, TABLE_TOP_Y - 5, {
    count: 10,
    colors: ['#ffd05a', '#fff7ea', '#ea5a43'],
    speed: 34,
  })
  waiter.isHappy = true
  void timeline.animate(waiter, { reach: 0, armLift: 0 }, 0.35)
  for (const guest of table.guests) {
    guest.isHappy = true
    void stage.jump(guest, 4, 0.3)
  }
  await timeline.wait(0.9)
  waiter.isHappy = false
  table.guests.forEach((guest) => (guest.isHappy = false))
}

async function walkWaiter({ state, timeline }: SceneStage, x: number): Promise<void> {
  const { waiter } = state
  const distance = Math.abs(x - waiter.x)
  const duration = WALK_START_SECONDS + distance / WALK_SPEED
  waiter.direction = x < waiter.x ? -1 : 1
  void timeline.animate(waiter, { walk: 1 }, 0.18)
  void timeline
    .animate(waiter, { dishLag: 1.5 }, 0.25, 'out')
    .then(() => timeline.animate(waiter, { dishLag: 0 }, 0.4))
  void timeline.animate(waiter, { step: waiter.step + distance / STRIDE }, duration)
  await timeline.animate(waiter, { x }, duration)
  void timeline.animate(waiter, { walk: 0 }, 0.2)
  void timeline
    .animate(waiter, { dishLag: -1.6 }, 0.12, 'out')
    .then(() => timeline.animate(waiter, { dishLag: 0 }, 0.6, 'spring'))
}
