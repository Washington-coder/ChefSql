import { DAY1_EXAMPLES } from './day1/examples'
import { DAY1_MISSIONS } from './day1/missions'
import day1SeedSql from './day1/seed.sql?raw'
import { DAY2_EXAMPLES } from './day2/examples'
import { DAY2_MISSIONS } from './day2/missions'
import day2SeedSql from './day2/seed.sql?raw'
import { DAY3_EXAMPLES } from './day3/examples'
import { DAY3_MISSIONS } from './day3/missions'
import day3SeedSql from './day3/seed.sql?raw'
import { DAY4_EXAMPLES } from './day4/examples'
import { DAY4_MISSIONS } from './day4/missions'
import day4SeedSql from './day4/seed.sql?raw'
import type { ExampleQuery } from './exampleQueries'
import type { Mission } from './mission'

export type DayId = 1 | 2 | 3 | 4

export const DAY_IDS: DayId[] = [1, 2, 3, 4]

export interface DayContent {
  title: string
  place: string
  focus: string
  seedSql: string
  examples: ExampleQuery[]
  missions: Mission[]
  /** Quantas mesas cabem no cenário. As outras aparecem na lista abaixo da cena. */
  seatCount: number
}

export const DAY_CONTENT: Record<DayId, DayContent> = {
  1: {
    title: 'Abertura',
    place: 'Quiosque de Rua',
    focus: 'SELECT, WHERE, LIMIT, ORDER BY',
    seedSql: day1SeedSql,
    examples: DAY1_EXAMPLES,
    missions: DAY1_MISSIONS,
    seatCount: 3,
  },
  2: {
    title: 'Horário de Pico',
    place: 'Restaurante',
    focus: 'COUNT, SUM, GROUP BY',
    seedSql: day2SeedSql,
    examples: DAY2_EXAMPLES,
    missions: DAY2_MISSIONS,
    seatCount: 4,
  },
  3: {
    title: 'Fornecedor',
    place: 'Estoque',
    focus: 'INSERT, UPDATE, DELETE',
    seedSql: day3SeedSql,
    examples: DAY3_EXAMPLES,
    missions: DAY3_MISSIONS,
    seatCount: 0,
  },
  4: {
    title: 'Banquete',
    place: 'Cozinha Sofisticada',
    focus: 'INNER JOIN',
    seedSql: day4SeedSql,
    examples: DAY4_EXAMPLES,
    missions: DAY4_MISSIONS,
    seatCount: 4,
  },
}
