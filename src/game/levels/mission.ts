import type { MissionGoal } from '../engine/evaluator'

export interface Mission {
  id: string
  /** O que está acontecendo no restaurante. */
  story: string
  /** O que a consulta precisa fazer, com as colunas pedidas. */
  objective: string
  goal: MissionGoal
  /** Da mais vaga para a mais direta. */
  hints: string[]
}
