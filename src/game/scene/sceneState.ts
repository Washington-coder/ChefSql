import { CUSTOMER_LOOKS } from '../art/characters'
import type { DishName } from '../art/dishes'
import type { FoodName } from '../art/foods'
import type { PixelArt } from '../art/pixelArt'
import { getDishSprite } from './dishSprites'
import type { SceneClock } from './motion'
import type { SceneTable } from './sceneEvents'
import {
  CHEF_POSITION,
  KIOSK_TABLE_CENTERS_X,
  SUPPLIER_FLOOR_Y,
  SUPPLIER_START_X,
  TABLE_CENTERS_X,
  WAITER_FLOOR_Y,
  WAITER_START_X,
} from './sceneLayout'

export const KIOSK_DAY = 1
export const SUPPLIER_DAY = 3
const SMALLEST_FILL = 0.06
/** Ímpar, para que clientes seguidos percorram todos os visuais antes de repetir. */
const LOOK_STEP = 3

/** Pulo e achatamento, comuns a quem reage saltando. */
export interface Jumper {
  hop: number
  /** Positivo achata, negativo estica. */
  squash: number
}

export interface ChefState extends Jumper {
  x: number
  y: number
  look: number
  shake: number
  hatLift: number
  isHappy: boolean
  isSad: boolean
  leftHandX: number
  leftHandY: number
  rightHandX: number
  rightHandY: number
}

/** Mãos apoiadas na bancada. */
export const RESTING_HANDS = { leftHandX: -7, leftHandY: -6, rightHandX: 7, rightHandY: -6 }

export interface WaiterState {
  x: number
  y: number
  direction: 1 | -1
  /** 0 parado, 1 andando. */
  walk: number
  /** Fase do passo. Avança com a distância, para o pé não deslizar no chão. */
  step: number
  armLift: number
  reach: number
  /** O prato balança para trás quando ele arranca e para a frente quando freia. */
  dishLag: number
  squash: number
  dish: DishName | null
  isHappy: boolean
}

export interface SupplierState {
  x: number
  y: number
  walk: number
  step: number
  crateLift: number
  crate: FoodName | null
}

export interface GuestState extends Jumper {
  look: number
  isHappy: boolean
  /** Rosto vermelho de raiva, de 0 a 1. */
  redness: number
}

export interface TableState {
  customerId: number
  x: number
  data: SceneTable
  guests: GuestState[]
  scale: number
  orderScale: number
  ratingScale: number
  patience: number
  plate: DishName | null
  plateSquash: number
}

export interface FlyingItem {
  look:
    | { type: 'art'; art: PixelArt }
    | { type: 'crate'; food: FoodName }
    | { type: 'dot'; color: string }
  x: number
  y: number
  /** Altura acima da trajetória reta, para fazer o arco. */
  lift: number
  scale: number
}

export interface StockSlot {
  food: FoodName
  x: number
  y: number
  container: 'crate' | 'loose'
  isSpoiled: boolean
  scale: number
  squash: number
  /** Quanto a caixa está cheia: 1 é o normal. */
  fill: number
}

/** Etiqueta com um número que muda: estoque ou resultado de uma conta. */
export interface NumberTag {
  x: number
  y: number
  value: number
  scale: number
}

export interface SceneState {
  day: number
  clock: SceneClock
  /** 0 a 1 enquanto o cenário sobe, no começo do dia. */
  entrance: number
  chef: ChefState
  waiter: WaiterState
  supplier: SupplierState | null
  tables: TableState[]
  stock: StockSlot[]
  items: FlyingItem[]
  tag: NumberTag
  fridgeOpening: number
  binLift: number
  binSquash: number
  potSquash: number
  /** Linha que liga as duas tabelas no JOIN. */
  joinLine: number
}

// Na mesma ordem da geladeira do Dia 3: em cima, no meio e embaixo.
const STOCK_ROWS: { y: number; slots: [FoodName, number, 'crate' | 'loose'][] }[] = [
  {
    y: 42,
    slots: [
      ['tomato', 133, 'crate'],
      ['carrot', 154, 'crate'],
      ['egg', 175, 'crate'],
    ],
  },
  {
    y: 62,
    slots: [
      ['potato', 141, 'crate'],
      ['lettuce', 176, 'loose'],
      ['fish', 193, 'loose'],
      ['meat', 210, 'loose'],
      ['parsley', 226, 'loose'],
    ],
  },
  {
    y: 82,
    slots: [
      ['onion', 133, 'crate'],
      ['chicken', 152, 'loose'],
      ['garlic', 167, 'loose'],
      ['sausage', 182, 'loose'],
      ['chives', 197, 'loose'],
      ['oregano', 212, 'loose'],
    ],
  },
]
/** O que já chega vencido no Dia 3. */
const SPOILED_FOODS: FoodName[] = ['lettuce', 'fish', 'meat', 'parsley']
/** Espaço vazio na prateleira de cima, para a entrega do fornecedor. */
export const DELIVERY_SLOT = { x: 214, y: 42 }

export function createStockSlot(
  food: FoodName,
  x: number,
  y: number,
  container: StockSlot['container'],
): StockSlot {
  const isSpoiled = SPOILED_FOODS.includes(food)
  return { food, x, y, container, isSpoiled, scale: 1, squash: 0, fill: 1 }
}

function createStock(): StockSlot[] {
  return STOCK_ROWS.flatMap(({ y, slots }) =>
    slots.map(([food, x, container]) => createStockSlot(food, x, y, container)),
  )
}

export function getPatienceFill({ mood, patienceLeft }: SceneTable): number {
  return mood === 'eating' ? 1 : Math.max(patienceLeft, SMALLEST_FILL)
}

export function getTableX(day: number, seat: number): number {
  return (day === KIOSK_DAY ? KIOSK_TABLE_CENTERS_X : TABLE_CENTERS_X)[seat]
}

/** Depois da primeira volta, o par começa em outro ponto, para duas mesas não ficarem iguais. */
function getCustomerLooks(customerId: number): [number, number] {
  const count = CUSTOMER_LOOKS.length
  const index = customerId - 1
  const firstLook = index * LOOK_STEP + Math.floor(index / count)
  return [firstLook % count, (firstLook + LOOK_STEP) % count]
}

export function createTable(data: SceneTable, x: number): TableState {
  const isEating = data.mood === 'eating'
  const looks = getCustomerLooks(data.customerId).slice(0, data.people > 1 ? 2 : 1)
  return {
    customerId: data.customerId,
    x,
    data,
    guests: looks.map((look) => ({
      look,
      isHappy: false,
      redness: data.mood === 'angry' ? 1 : 0,
      hop: 0,
      squash: 0,
    })),
    scale: 1,
    orderScale: isEating || data.dish === null ? 0 : 1,
    ratingScale: isEating && data.rating !== null ? 1 : 0,
    patience: getPatienceFill(data),
    plate: isEating && data.dish !== null ? getDishSprite(data.dish) : null,
    plateSquash: 0,
  }
}

export function createSceneState(day: number, tables: SceneTable[], isStill: boolean): SceneState {
  return {
    day,
    clock: { time: 0, isStill },
    entrance: 1,
    chef: {
      ...CHEF_POSITION,
      ...RESTING_HANDS,
      hop: 0,
      squash: 0,
      look: 0,
      shake: 0,
      hatLift: 0,
      isHappy: false,
      isSad: false,
    },
    waiter: {
      x: WAITER_START_X,
      y: WAITER_FLOOR_Y,
      direction: 1,
      walk: 0,
      step: 0,
      armLift: 0,
      reach: 0,
      dishLag: 0,
      squash: 0,
      dish: null,
      isHappy: false,
    },
    supplier:
      day === SUPPLIER_DAY
        ? {
            x: SUPPLIER_START_X,
            y: SUPPLIER_FLOOR_Y,
            walk: 0,
            step: 0,
            crateLift: 0,
            crate: 'broccoli',
          }
        : null,
    tables: tables.map((data, seat) => createTable(data, getTableX(day, seat))),
    stock: day === SUPPLIER_DAY ? createStock() : [],
    items: [],
    tag: { x: 0, y: 0, value: 0, scale: 0 },
    fridgeOpening: 0,
    binLift: 0,
    binSquash: 0,
    potSquash: 0,
    joinLine: 0,
  }
}
