import type { DishName } from '../art/dishes'
import type { FoodName } from '../art/foods'
import { MOOD_COLORS } from '../art/colors'
import type { CellValue } from '../engine/sqlDatabase'
import { blankCommentsAndQuotes } from '../engine/sqlText'
import { findDishSprite } from './dishSprites'
import { findIngredientSprite } from './ingredientSprites'
import type { SceneEventMap } from './sceneEvents'

export interface FoodChange {
  food: FoodName
  /** null quando o ingrediente não existia. */
  before: number | null
  /** null quando o ingrediente foi removido. */
  after: number | null
}

export interface DotGroup {
  color: string
  size: number
}

export type QueryAnimation =
  | { type: 'fetch'; foods: FoodName[]; found: FoodName[] }
  /** Sem total quando a conta não cabe na etiqueta, que só mostra números inteiros. */
  | { type: 'count'; total: number | null }
  | { type: 'group'; groups: DotGroup[] }
  | { type: 'join'; dish: DishName; food: FoodName }
  | { type: 'insert' | 'update' | 'delete'; changes: FoodChange[] }

const COMMON_FOODS: FoodName[] = ['lettuce', 'tomato', 'onion', 'potato', 'lime']
const MAX_FOODS = 5
const MAX_GROUPS = 4
const MAX_GROUP_SIZE = 9
const GROUP_COLORS = ['#ffc94a', '#8cc8ee', '#ea5a43', '#7cc25e']
const STATUS_COLORS: Record<string, string> = {
  esperando: MOOD_COLORS.waiting,
  comendo: MOOD_COLORS.eating,
  irritado: MOOD_COLORS.angry,
}

/** Decide o que a cozinha encena, a partir do comando e do que ele trouxe do banco. */
export function planQueryAnimation({
  command,
  sql,
  rows,
  stockChanges,
}: SceneEventMap['queryExecuted']): QueryAnimation {
  if (command === 'join') {
    return planJoin(rows)
  }
  if (command !== 'select') {
    const changes = stockChanges.flatMap(({ ingredient, before, after }) => {
      const food = findIngredientSprite(ingredient)
      return food === undefined ? [] : [{ food, before, after }]
    })
    return { type: command, changes }
  }

  const structure = blankCommentsAndQuotes(sql)
  if (/\bGROUP\s+BY\b/i.test(structure)) {
    return { type: 'group', groups: rows.slice(0, MAX_GROUPS).map(toDotGroup) }
  }
  if (/\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(structure)) {
    const total = rows.at(0)?.at(0)
    return { type: 'count', total: isWholeNumber(total) ? total : null }
  }
  return planFetch(sql, rows)
}

function isWholeNumber(value: CellValue | undefined): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function planFetch(sql: string, rows: CellValue[][]): QueryAnimation {
  const quotedTexts = [...sql.matchAll(/'([^']*)'/g)].map(([, text]) => text)
  const named = findFoods([...rows.flat(), ...(rows.length > 0 ? quotedTexts : [])])
  const foundCount = Math.min(rows.length, MAX_FOODS)
  const found = fillWithCommonFoods(named, foundCount).slice(0, foundCount)
  return { type: 'fetch', foods: fillWithCommonFoods(found, MAX_FOODS), found }
}

function planJoin(rows: CellValue[][]): QueryAnimation {
  const dish = rows.flat().flatMap((cell) => findDishSprite(String(cell)) ?? [])
  return {
    type: 'join',
    dish: dish[0] ?? 'lemon-salmon',
    food: findFoods(rows.flat())[0] ?? 'lemon',
  }
}

function findFoods(cells: CellValue[]): FoodName[] {
  return [...new Set(cells.flatMap((cell) => findIngredientSprite(String(cell)) ?? []))]
}

function fillWithCommonFoods(foods: FoodName[], count: number): FoodName[] {
  const missing = Math.max(0, count - foods.length)
  return [...foods, ...COMMON_FOODS.filter((food) => !foods.includes(food)).slice(0, missing)]
}

function toDotGroup(row: CellValue[], index: number): DotGroup {
  const lastCell = row.at(-1)
  const size = typeof lastCell === 'number' ? Math.round(lastCell) : 1
  return {
    color: STATUS_COLORS[String(row[0])] ?? GROUP_COLORS[index],
    size: Math.max(1, Math.min(MAX_GROUP_SIZE, size)),
  }
}
