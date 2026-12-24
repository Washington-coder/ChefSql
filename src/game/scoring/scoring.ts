import {
  ANGRY_CUSTOMER_PENALTY,
  EFFICIENCY_BONUSES,
  HINT_PENALTY,
  MAX_SPEED_BONUS,
  MAX_STARS,
  MISSION_BASE_POINTS,
  THREE_STARS_RATIO,
  TWO_STARS_RATIO,
} from '../config'

export const MAX_MISSION_SCORE = MISSION_BASE_POINTS + MAX_SPEED_BONUS + EFFICIENCY_BONUSES[0]

interface MissionPerformance {
  /** Total de envios, contando o que acertou. */
  attempts: number
  hintsUsed: number
  /** Paciência média dos clientes no momento do acerto, de 0 a 1. */
  patienceLeft: number
}

export function calculateMissionScore({
  attempts,
  hintsUsed,
  patienceLeft,
}: MissionPerformance): number {
  const speedBonus = Math.round(MAX_SPEED_BONUS * patienceLeft)
  const efficiencyBonus = EFFICIENCY_BONUSES[attempts - 1] ?? 0
  const score = MISSION_BASE_POINTS + speedBonus + efficiencyBonus - HINT_PENALTY * hintsUsed
  return Math.max(0, score)
}

export function calculateDayScore(missionScores: number[], angryCustomerCount: number): number {
  const total = missionScores.reduce((sum, score) => sum + score, 0)
  return Math.max(0, total - ANGRY_CUSTOMER_PENALTY * angryCustomerCount)
}

export function calculateStars(dayScore: number, missionCount: number): number {
  const ratio = dayScore / (MAX_MISSION_SCORE * missionCount)
  if (ratio >= THREE_STARS_RATIO) {
    return MAX_STARS
  }
  return ratio >= TWO_STARS_RATIO ? 2 : 1
}

/** Média com uma casa decimal, ou null quando ninguém avaliou. */
export function calculateAverageRating(ratings: number[]): number | null {
  if (ratings.length === 0) {
    return null
  }
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
  return Math.round(average * 10) / 10
}
