import { DAY1_EXAMPLES } from './day1/examples'
import day1SeedSql from './day1/seed.sql?raw'
import { DAY2_EXAMPLES } from './day2/examples'
import day2SeedSql from './day2/seed.sql?raw'
import { DAY3_EXAMPLES } from './day3/examples'
import day3SeedSql from './day3/seed.sql?raw'
import { DAY4_EXAMPLES } from './day4/examples'
import day4SeedSql from './day4/seed.sql?raw'
import type { ExampleQuery } from './exampleQueries'

export type DayId = 1 | 2 | 3 | 4

export interface DayContent {
  seedSql: string
  examples: ExampleQuery[]
}

export const DAY_CONTENT: Record<DayId, DayContent> = {
  1: { seedSql: day1SeedSql, examples: DAY1_EXAMPLES },
  2: { seedSql: day2SeedSql, examples: DAY2_EXAMPLES },
  3: { seedSql: day3SeedSql, examples: DAY3_EXAMPLES },
  4: { seedSql: day4SeedSql, examples: DAY4_EXAMPLES },
}
