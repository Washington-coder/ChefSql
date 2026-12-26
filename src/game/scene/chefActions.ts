import { DISH_ART } from '../art/dishes'
import type { FoodName } from '../art/foods'
import type { DotGroup, QueryAnimation } from './queryAnimation'
import { CHEF_POSITION, FRIDGE_SHELF, POT_POSITION, SHOWCASE_Y } from './sceneLayout'
import type { FlyingItem } from './sceneState'
import type { SceneStage } from './SceneStage'
import { playDelete, playInsert, playUpdate } from './stockActions'

const SHOWCASE_START_X = 27
const SHOWCASE_SPACING = 13

export function playQuery(stage: SceneStage, animation: QueryAnimation): Promise<void> {
  switch (animation.type) {
    case 'fetch':
      return playFetch(stage, animation.foods, animation.found)
    case 'count':
      return playCount(stage, animation.total)
    case 'group':
      return playGroup(stage, animation.groups)
    case 'join':
      return playJoin(stage, animation)
    case 'insert':
      return playInsert(stage, animation.changes)
    case 'update':
      return playUpdate(stage, animation.changes)
    case 'delete':
      return playDelete(stage, animation.changes)
  }
}

async function moveChef(stage: SceneStage, x: number): Promise<void> {
  const { chef } = stage.state
  void stage.timeline.animate(chef, { look: Math.sign(x - chef.x) }, 0.12)
  await stage.timeline.animate(chef, { x }, 0.4)
}

/** SELECT: tira ingredientes da geladeira, mostra e fica só com os que a consulta encontrou. */
async function playFetch(stage: SceneStage, foods: FoodName[], found: FoodName[]): Promise<void> {
  const { state, timeline } = stage
  await moveChef(stage, 40)
  void stage.moveHands({ leftHandX: -10, leftHandY: -13 }, 0.2)
  await timeline.animate(state, { fridgeOpening: 1 }, 0.35, 'back')

  void stage.moveHands({ leftHandX: -8, leftHandY: -17, rightHandX: 8, rightHandY: -17 })
  const items = foods.map((food) => stage.addFood(food, FRIDGE_SHELF.x, FRIDGE_SHELF.y))
  await Promise.all(items.map((item, index) => presentFood(stage, item, index)))

  const foundItems = items.filter((_, index) => found.includes(foods[index]))
  const others = items.filter((item) => !foundItems.includes(item))
  await Promise.all(others.map((item, index) => dropFood(stage, item, index * 0.05)))
  if (foundItems.length === 1) {
    await magnifyFood(stage, foundItems[0])
  } else {
    await timeline.wait(0.35)
  }

  void timeline.animate(state, { fridgeOpening: 0 }, 0.35)
  void moveChef(stage, CHEF_POSITION.x)
  void stage.restHands()
  await Promise.all(foundItems.map((item, index) => cookFood(stage, item, index * 0.08)))
}

async function presentFood(stage: SceneStage, item: FlyingItem, index: number): Promise<void> {
  await stage.timeline.wait(index * 0.08)
  void stage.timeline.animate(item, { scale: 1 }, 0.25, 'out')
  const x = SHOWCASE_START_X + index * SHOWCASE_SPACING
  await stage.toss(item, x, SHOWCASE_Y, { height: 12, duration: 0.45 })
}

async function dropFood(stage: SceneStage, item: FlyingItem, delay: number): Promise<void> {
  await stage.timeline.animate(item, { scale: 0, y: item.y + 8 }, 0.3, 'in', delay)
  stage.removeItem(item)
}

async function magnifyFood(stage: SceneStage, item: FlyingItem): Promise<void> {
  const { x } = CHEF_POSITION
  await stage.timeline.animate(item, { x, y: SHOWCASE_Y - 2, scale: 1.7 }, 0.45, 'back')
  stage.particles.burst(x, SHOWCASE_Y - 8)
  await stage.timeline.wait(0.35)
}

async function cookFood(stage: SceneStage, item: FlyingItem, delay: number): Promise<void> {
  await stage.timeline.wait(delay)
  void stage.timeline.animate(item, { scale: 0.6 }, 0.45)
  await stage.toss(item, POT_POSITION.x, POT_POSITION.y - 3, { height: 14, duration: 0.45 })
  stage.removeItem(item)
  stage.shakePot()
}

/** COUNT e outras contas: aponta cada mesa e mostra o resultado. */
async function playCount(stage: SceneStage, total: number | null): Promise<void> {
  const { state, timeline } = stage
  void timeline.animate(state.chef, { look: 1 }, 0.2)
  await stage.moveHands({ rightHandX: 11, rightHandY: -15 })
  for (const table of state.tables) {
    void stage.moveHands({ rightHandY: -12 }, 0.12).then(() => stage.moveHands({ rightHandY: -15 }))
    table.guests.forEach((guest) => void stage.jump(guest, 3, 0.26))
    await timeline.wait(0.3)
  }
  if (total !== null) {
    await showTotal(stage, total)
  }
  await stage.restHands()
}

async function showTotal(stage: SceneStage, total: number): Promise<void> {
  const { tag } = stage.state
  Object.assign(tag, { x: CHEF_POSITION.x, y: SHOWCASE_Y, value: total, scale: 0 })
  await stage.timeline.animate(tag, { scale: 1.3 }, 0.4, 'back')
  stage.particles.burst(tag.x, tag.y - 8)
  await stage.timeline.wait(0.7)
  await stage.timeline.animate(tag, { scale: 0 }, 0.2, 'in')
}

const DOTS_PER_ROW = 3

/** GROUP BY: os clientes espalhados no salão se juntam em um monte por grupo. */
async function playGroup(stage: SceneStage, groups: DotGroup[]): Promise<void> {
  const { timeline } = stage
  void stage.moveHands({ leftHandX: -9, leftHandY: -19, rightHandX: 9, rightHandY: -19 })
  const dots = groups.flatMap(({ color, size }, group) =>
    Array.from({ length: size }, (_, index) => ({
      item: stage.addItem(
        { type: 'dot', color },
        130 + ((index * 53 + group * 71) % 170),
        30 + ((index * 17 + group * 11) % 18),
      ),
      pileX: 14 + group * 28 + (index % DOTS_PER_ROW) * 7,
      pileY: 12 + Math.floor(index / DOTS_PER_ROW) * 7,
    })),
  )

  await Promise.all(
    dots.map(({ item }, index) => timeline.animate(item, { scale: 1 }, 0.35, 'back', index * 0.03)),
  )
  await Promise.all(
    dots.map(({ item, pileX, pileY }, index) =>
      timeline.animate(item, { x: pileX, y: pileY }, 0.7, 'smooth', index * 0.025),
    ),
  )
  await timeline.wait(0.7)
  void stage.restHands()
  await Promise.all(dots.map(({ item }) => dropFood(stage, item, 0)))
}

/** INNER JOIN: um prato e um ingrediente se ligam e viram uma coisa só. */
async function playJoin(
  stage: SceneStage,
  { dish, food }: Extract<QueryAnimation, { type: 'join' }>,
): Promise<void> {
  const { state, timeline } = stage
  const { x } = CHEF_POSITION
  void stage.moveHands({ leftHandX: -11, leftHandY: -17, rightHandX: 11, rightHandY: -17 }, 0.4)
  const order = stage.addItem({ type: 'art', art: DISH_ART[dish] }, 28, SHOWCASE_Y)
  const ingredient = stage.addFood(food, 86, SHOWCASE_Y)
  void timeline.animate(order, { scale: 1 }, 0.4, 'back')
  await timeline.animate(ingredient, { scale: 1 }, 0.4, 'back', 0.12)
  await timeline.animate(state, { joinLine: 1 }, 0.45)
  await timeline.wait(0.15)

  void stage.moveHands({ leftHandX: -4, leftHandY: -19, rightHandX: 4, rightHandY: -19 }, 0.35)
  void timeline.animate(order, { x }, 0.35, 'in')
  await timeline.animate(ingredient, { x }, 0.35, 'in')
  state.joinLine = 0
  stage.removeItem(ingredient)
  order.scale = 1.9
  stage.particles.burst(x, SHOWCASE_Y - 6, { count: 12, speed: 40 })
  await timeline.animate(order, { scale: 1.4 }, 0.6, 'spring')
  void stage.restHands()
  await dropFood(stage, order, 0.1)
}

const HEAD_SHAKES = [2.5, -2.5, 2, -2, 1, 0]

export async function playFailure(stage: SceneStage): Promise<void> {
  const { chef } = stage.state
  stage.shakePot()
  stage.particles.burst(POT_POSITION.x, POT_POSITION.y - 16, {
    count: 10,
    colors: ['#4a3a4a', '#6d5a68'],
    speed: 22,
    size: 5,
    lifetime: 1,
    gravity: -30,
  })
  chef.isSad = true
  void stage.moveHands({ leftHandX: -5, leftHandY: -20, rightHandX: 5, rightHandY: -20 }, 0.25)
  for (const shake of HEAD_SHAKES) {
    await stage.timeline.animate(chef, { shake }, 0.11)
  }
  await stage.timeline.wait(0.35)
  await stage.restHands()
  chef.isSad = false
}

/** `onLanded` roda quando ele volta ao chão: o garçom já pode sair, sem esperar o fim da festa. */
export async function playCheer(stage: SceneStage, onLanded: () => void): Promise<void> {
  const { chef } = stage.state
  chef.isHappy = true
  void stage.moveHands({ leftHandX: -10, leftHandY: -20, rightHandX: 10, rightHandY: -20 }, 0.25)
  void tossHat(stage)
  await stage.jump(chef, 9, 0.42)
  onLanded()
  await stage.timeline.wait(0.35)
  chef.isHappy = false
  await stage.restHands()
}

async function tossHat({ state, timeline }: SceneStage): Promise<void> {
  await timeline.animate(state.chef, { hatLift: 5 }, 0.24, 'out', 0.12)
  await timeline.animate(state.chef, { hatLift: 0 }, 0.4, 'spring')
}
