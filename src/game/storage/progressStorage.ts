import { MAX_RATING, MAX_STARS } from '../config'
import { DAY_IDS, type DayId } from '../levels/dayContent'

const STORAGE_KEY = 'chef-sql-progress'

export interface DayRecord {
  stars: number
  score: number
  averageRating: number | null
}

/** Só tem os dias já concluídos. O próximo dia se libera a partir deles. */
export type Progress = Partial<Record<DayId, DayRecord>>

export function loadProgress(): Progress {
  try {
    return parseProgress(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'))
  } catch {
    // JSON corrompido ou armazenamento bloqueado pelo navegador: o jogo começa do zero.
    return {}
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Sem espaço ou em aba restrita, o progresso vale só até fechar a página.
  }
}

function parseProgress(data: unknown): Progress {
  if (!isObject(data)) {
    return {}
  }
  const progress: Progress = {}
  for (const dayId of DAY_IDS) {
    const record = parseRecord(data[dayId])
    if (record === null) {
      // Os dias se liberam em sequência: um dia ilegível invalida os seguintes.
      break
    }
    progress[dayId] = record
  }
  return progress
}

function parseRecord(data: unknown): DayRecord | null {
  if (!isObject(data)) {
    return null
  }
  const { stars, score, averageRating } = data
  if (!isInRange(stars, 1, MAX_STARS) || !isInRange(score, 0, Infinity)) {
    return null
  }
  return {
    stars: Math.round(stars),
    score,
    averageRating: isInRange(averageRating, 0, MAX_RATING) ? averageRating : null,
  }
}

function isObject(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null
}

function isInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && value >= min && value <= max
}
