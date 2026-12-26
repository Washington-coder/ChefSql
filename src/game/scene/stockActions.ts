import type { FoodName } from '../art/foods'
import type { FoodChange } from './queryAnimation'
import {
  BIN_POSITION,
  CHEF_POSITION,
  FRIDGE_SHELF,
  POT_POSITION,
  SHOWCASE_Y,
  SUPPLIER_SHELF_X,
  SUPPLIER_START_X,
} from './sceneLayout'
import {
  createStockSlot,
  DELIVERY_SLOT,
  type FlyingItem,
  type SceneState,
  type StockSlot,
  type SupplierState,
} from './sceneState'
import type { SceneStage } from './SceneStage'

const TOSSED_COUNT = 6
const FULL_CRATE = 2
const SAMPLE_FOOD: FoodName = 'tomato'

function findSlot(stage: SceneStage, food: FoodName): StockSlot | undefined {
  return stage.state.stock.find((slot) => slot.food === food)
}

/** Leva o estoque direto ao estado final, para quem prefere não ver movimento. */
export function applyStockChanges(state: SceneState, changes: FoodChange[]): void {
  if (state.supplier === null) {
    return
  }
  const removed = changes.filter(({ after }) => after === null).map(({ food }) => food)
  state.stock = state.stock.filter(({ food }) => !removed.includes(food))
  const newFood = changes.find(({ before }) => before === null)?.food
  if (newFood !== undefined) {
    state.stock.push(createStockSlot(newFood, DELIVERY_SLOT.x, DELIVERY_SLOT.y, 'crate'))
  }
}

/** INSERT: no estoque, o fornecedor entrega uma caixa. Nos outros dias, o chef guarda na geladeira. */
export async function playInsert(stage: SceneStage, changes: FoodChange[]): Promise<void> {
  const { supplier } = stage.state
  const newFood = changes.find(({ before }) => before === null)?.food
  if (supplier === null || newFood === undefined) {
    await storeInFridge(stage, newFood ?? SAMPLE_FOOD)
    return
  }

  supplier.crate = newFood
  await walkSupplier(stage, supplier, SUPPLIER_SHELF_X)
  await stage.timeline.animate(supplier, { crateLift: 1 }, 0.35, 'back')
  supplier.crate = null
  const crate = stage.addItem({ type: 'crate', food: newFood }, supplier.x, 75, 1)
  void stage.timeline.animate(supplier, { crateLift: 0 }, 0.45, 'back')
  await stage.toss(crate, DELIVERY_SLOT.x, DELIVERY_SLOT.y, { height: 14, duration: 0.5 })

  stage.removeItem(crate)
  const slot = createStockSlot(newFood, DELIVERY_SLOT.x, DELIVERY_SLOT.y, 'crate')
  stage.state.stock.push(slot)
  settleSlot(stage, slot)
  void walkSupplier(stage, supplier, SUPPLIER_START_X)
}

async function walkSupplier(stage: SceneStage, supplier: SupplierState, x: number): Promise<void> {
  const { timeline } = stage
  void timeline.animate(supplier, { walk: 1 }, 0.15)
  void timeline.animate(supplier, { step: supplier.step + 13 }, 0.9)
  await timeline.animate(supplier, { x }, 0.9)
  await timeline.animate(supplier, { walk: 0 }, 0.12)
}

async function storeInFridge(stage: SceneStage, food: FoodName): Promise<void> {
  const { state, timeline } = stage
  const item = stage.addFood(food, CHEF_POSITION.x, SHOWCASE_Y)
  void stage.moveHands({ leftHandX: -8, leftHandY: -17, rightHandX: 8, rightHandY: -17 })
  await timeline.animate(item, { scale: 1.4 }, 0.4, 'back')
  await timeline.animate(state, { fridgeOpening: 1 }, 0.35, 'back')
  void timeline.animate(item, { scale: 0.8 }, 0.5)
  await stage.toss(item, FRIDGE_SHELF.x, FRIDGE_SHELF.y, { height: 16, duration: 0.5 })
  stage.removeItem(item)
  stage.particles.burst(FRIDGE_SHELF.x, FRIDGE_SHELF.y - 4)
  void stage.restHands()
  await timeline.animate(state, { fridgeOpening: 0 }, 0.35)
}

/** UPDATE: a etiqueta vai do número antigo ao novo enquanto os itens entram ou saem. */
export async function playUpdate(stage: SceneStage, changes: FoodChange[]): Promise<void> {
  const change = changes.find(({ before, after }) => before !== null && after !== null)
  const slot = change && findSlot(stage, change.food)
  const food = change?.food ?? SAMPLE_FOOD
  const { tag } = stage.state
  const isLess = (change?.after ?? 0) < (change?.before ?? 0)
  const place = slot ?? { x: CHEF_POSITION.x, y: SHOWCASE_Y }
  void stage.moveHands({ rightHandX: 10, rightHandY: -15 })
  void stage.timeline.animate(stage.state.chef, { look: Math.sign(place.x - CHEF_POSITION.x) }, 0.2)

  if (change !== undefined) {
    Object.assign(tag, { x: place.x, y: place.y - 14, value: change.before ?? 0, scale: 0 })
    await stage.timeline.animate(tag, { scale: 1 }, 0.4, 'back')
  }
  const tossed = Array.from({ length: TOSSED_COUNT }, (_, index) =>
    moveStockItem(stage, food, { slot, place, isLess, index }),
  )
  if (change !== undefined) {
    await stage.timeline.animate(tag, { value: change.after ?? 0 }, 1, 'smooth', 0.2)
  }
  await Promise.all(tossed)
  stage.particles.burst(place.x, place.y - 12)
  await stage.timeline.wait(0.5)
  void stage.timeline.animate(tag, { scale: 0 }, 0.25, 'in')
  await stage.restHands()
}

interface StockMove {
  slot: StockSlot | undefined
  place: { x: number; y: number }
  isLess: boolean
  index: number
}

async function moveStockItem(
  stage: SceneStage,
  food: FoodName,
  { slot, place, isLess, index }: StockMove,
): Promise<void> {
  await stage.timeline.wait(index * 0.12)
  const spread = place.x + (index % 3) * 4 - 4
  if (isLess) {
    const item = stage.addFood(food, spread, place.y - 6, 0.7)
    await stage.toss(item, POT_POSITION.x, POT_POSITION.y - 3, { height: 16, duration: 0.6 })
    stage.removeItem(item)
    stage.shakePot()
    return
  }
  const item = stage.addFood(food, spread + 10, -8, 0.7)
  await stage.toss(item, spread, place.y - 4, { height: 0, duration: 0.42 })
  stage.removeItem(item)
  if (slot !== undefined) {
    settleSlot(stage, slot)
    slot.fill = Math.min(FULL_CRATE, slot.fill + (FULL_CRATE - 1) / TOSSED_COUNT)
  }
}

function settleSlot(stage: SceneStage, slot: StockSlot): void {
  slot.squash = 0.14
  void stage.timeline.animate(slot, { squash: 0 }, 0.5, 'spring')
  stage.particles.burst(slot.x, slot.y - 2, { count: 5, speed: 16 })
}

/** DELETE: o que saiu do estoque vai para a lixeira, que sobe por trás da bancada. */
export async function playDelete(stage: SceneStage, changes: FoodChange[]): Promise<void> {
  const { state, timeline } = stage
  void stage.moveHands({ rightHandX: 9, rightHandY: -18 })
  void timeline.animate(state.chef, { look: 1 }, 0.2)
  await timeline.animate(state, { binLift: 1 }, 0.45, 'back')

  const removed = changes.filter(({ after }) => after === null).map(({ food }) => food)
  const items = (removed.length > 0 ? removed : [SAMPLE_FOOD]).map((food) => takeOut(stage, food))
  await Promise.all(items.map((item, index) => throwAway(stage, item, index * 0.25)))

  await timeline.wait(0.3)
  void timeline.animate(state, { binLift: 0 }, 0.35, 'in')
  await stage.restHands()
}

function takeOut(stage: SceneStage, food: FoodName): FlyingItem {
  const slot = findSlot(stage, food)
  if (slot === undefined) {
    return stage.addFood(food, CHEF_POSITION.x, SHOWCASE_Y, 1)
  }
  stage.state.stock = stage.state.stock.filter((other) => other !== slot)
  return stage.addFood(food, slot.x, slot.y, 1)
}

async function throwAway(stage: SceneStage, item: FlyingItem, delay: number): Promise<void> {
  const { state, timeline } = stage
  await timeline.wait(delay)
  void timeline.animate(item, { scale: 0.6 }, 0.7, 'in')
  await stage.toss(item, BIN_POSITION.x, BIN_POSITION.y - 20, { height: 34, duration: 0.7 })
  stage.removeItem(item)
  state.binSquash = 0.2
  void timeline.animate(state, { binSquash: 0 }, 0.5, 'spring')
  stage.particles.burst(BIN_POSITION.x, BIN_POSITION.y - 24, {
    count: 5,
    colors: ['#b8a68f', '#fff7ea'],
    speed: 14,
  })
}
