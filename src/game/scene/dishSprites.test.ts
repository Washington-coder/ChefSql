// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { DISH_ART } from '../art/dishes'
import { FOOD_ART } from '../art/foods'
import { createGameDatabase } from '../engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS } from '../levels/dayContent'
import { findDishSprite, getDishSprite } from './dishSprites'
import { findIngredientSprite } from './ingredientSprites'

async function readColumn(dayId: (typeof DAY_IDS)[number], sql: string): Promise<string[]> {
  const database = await createGameDatabase(DAY_CONTENT[dayId].seedSql)
  const outcome = database.runQuery(sql)
  database.close()
  if (outcome.status !== 'success') {
    throw new Error(outcome.message)
  }
  return outcome.result.rows.map(([cell]) => String(cell))
}

describe('getDishSprite', () => {
  it.each(DAY_IDS)('has art for every dish ordered on day %i', async (dayId) => {
    const dishes = await readColumn(dayId, 'SELECT DISTINCT prato_pedido FROM pedidos')

    expect(dishes.length).toBeGreaterThan(0)
    for (const dish of dishes) {
      expect(DISH_ART).toHaveProperty(getDishSprite(dish))
    }
  })

  it('fails with the name of a dish without art', () => {
    expect(() => getDishSprite('Pizza')).toThrow('Dish "Pizza" has no sprite')
    expect(findDishSprite('Pizza')).toBeUndefined()
  })
})

describe('findIngredientSprite', () => {
  it.each(DAY_IDS)('has art for everything in the fridge of day %i', async (dayId) => {
    const ingredients = await readColumn(dayId, 'SELECT ingrediente FROM geladeira')

    expect(ingredients.length).toBeGreaterThan(0)
    for (const ingredient of ingredients) {
      expect(FOOD_ART).toHaveProperty(findIngredientSprite(ingredient) ?? ingredient)
    }
  })

  it('finds nothing for a word that is not an ingredient', () => {
    expect(findIngredientSprite('Unicórnio')).toBeUndefined()
    expect(findIngredientSprite('toString')).toBeUndefined()
  })
})
