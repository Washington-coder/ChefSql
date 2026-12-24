import { CALM_PATIENCE, PATIENCE_DURATION_MS, RATING_STEPS } from '../config'

export type CustomerStatus = 'waiting' | 'eating' | 'angry'
export type CustomerMood = 'calm' | CustomerStatus

export interface Customer {
  id: number
  table: number
  people: number
  /** null quando a mesa ainda não pediu nada: ela não espera comida nem perde a paciência. */
  dish: string | null
  isVip: boolean
  status: CustomerStatus
  waitedMs: number
  /** Só conta quem perdeu a paciência durante o turno do jogador, não quem já chegou irritado. */
  hasLostPatience: boolean
  rating: number | null
}

export function isWaitingForFood({ dish, status }: Customer): boolean {
  return dish !== null && status !== 'eating'
}

/** Fração da paciência que resta, de 1 (acabou de chegar) a 0 (irritado). */
export function getPatienceLeft({ waitedMs }: Customer): number {
  return Math.max(0, 1 - waitedMs / PATIENCE_DURATION_MS)
}

export function getMood(customer: Customer): CustomerMood {
  return customer.status === 'waiting' && getPatienceLeft(customer) > CALM_PATIENCE
    ? 'calm'
    : customer.status
}

export function advancePatience(customers: Customer[], elapsedMs: number): Customer[] {
  return customers.map((customer) => {
    if (!isWaitingForFood(customer)) {
      return customer
    }
    const waitedMs = customer.waitedMs + elapsedMs
    const isNowAngry = customer.status === 'waiting' && waitedMs >= PATIENCE_DURATION_MS
    return isNowAngry
      ? { ...customer, waitedMs, status: 'angry', hasLostPatience: true }
      : { ...customer, waitedMs }
  })
}

/** Nota de 0 a 5 que o cliente dá ao ser servido, conforme o tempo que esperou. */
export function rateWait(waitedMs: number): number {
  const wait = waitedMs / PATIENCE_DURATION_MS
  return RATING_STEPS.find(({ maxWait }) => wait <= maxWait)?.rating ?? 0
}

/** Paciência média de quem espera. Quem já chegou irritado fica de fora: o jogador não tem culpa. */
export function getAveragePatience(customers: Customer[]): number {
  const counted = customers.filter(
    (customer) =>
      isWaitingForFood(customer) && (customer.status === 'waiting' || customer.hasLostPatience),
  )
  if (counted.length === 0) {
    return 1
  }
  return counted.reduce((sum, customer) => sum + getPatienceLeft(customer), 0) / counted.length
}
