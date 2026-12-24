// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createGameDatabase } from '../engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS } from '../levels/dayContent'
import { loadCustomers } from '../store/customerQueries'
import { getFrame, type SpriteManifest } from './artAssets'
import { getDishSprite } from './dishSprites'

const manifest = JSON.parse(
  readFileSync('public/assets/sprites/sprites.json', 'utf8'),
) as SpriteManifest

describe('getDishSprite', () => {
  it.each(DAY_IDS)('has art for every table and order of day %i', async (dayId) => {
    const database = await createGameDatabase(DAY_CONTENT[dayId].seedSql)
    const customers = loadCustomers(database)
    database.close()

    for (const { table, dish } of customers) {
      expect(getFrame(manifest, 'table-numbers', `table-${table}`)).toBeGreaterThanOrEqual(0)
      if (dish !== null) {
        for (const sheet of ['dishes', 'dishes-small', 'order-icons']) {
          expect(getFrame(manifest, sheet, getDishSprite(dish))).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('fails with the name of a dish without art', () => {
    expect(() => getDishSprite('Pizza')).toThrow('Dish "Pizza" has no sprite')
  })
})
