import type { Customer } from '../game/patience/patience'

export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    id: 1,
    table: 1,
    people: 2,
    dish: 'Salada da casa',
    isVip: false,
    status: 'waiting',
    waitedMs: 0,
    hasLostPatience: false,
    rating: null,
    ...overrides,
  }
}
