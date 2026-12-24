import { describe, expect, it } from 'vitest'
import { buildCustomer } from '../../test/customers'
import { PATIENCE_DURATION_MS } from '../config'
import { advancePatience, getAveragePatience, getMood, getPatienceLeft, rateWait } from './patience'

describe('advancePatience', () => {
  it('keeps the customer waiting until the last moment', () => {
    const [customer] = advancePatience([buildCustomer()], PATIENCE_DURATION_MS - 1)

    expect(customer.status).toBe('waiting')
    expect(getPatienceLeft(customer)).toBeGreaterThan(0)
  })

  it('marks the customer as angry when patience reaches zero', () => {
    const [customer] = advancePatience([buildCustomer()], PATIENCE_DURATION_MS)

    expect(customer).toMatchObject({ status: 'angry', hasLostPatience: true })
    expect(getPatienceLeft(customer)).toBe(0)
  })

  it('does not blame the player for a customer who arrived angry', () => {
    const [customer] = advancePatience(
      [buildCustomer({ status: 'angry', waitedMs: PATIENCE_DURATION_MS })],
      1000,
    )

    expect(customer).toMatchObject({
      status: 'angry',
      hasLostPatience: false,
      waitedMs: PATIENCE_DURATION_MS + 1000,
    })
  })

  it.each([
    ['is eating', buildCustomer({ status: 'eating' })],
    ['has not ordered', buildCustomer({ dish: null })],
  ])('ignores a customer who %s', (_, customer) => {
    expect(advancePatience([customer], PATIENCE_DURATION_MS)).toEqual([customer])
  })
})

describe('getMood', () => {
  it('goes from calm to waiting halfway through', () => {
    expect(getMood(buildCustomer())).toBe('calm')
    expect(getMood(buildCustomer({ waitedMs: PATIENCE_DURATION_MS / 2 }))).toBe('waiting')
    expect(getMood(buildCustomer({ status: 'angry' }))).toBe('angry')
    expect(getMood(buildCustomer({ status: 'eating' }))).toBe('eating')
  })
})

describe('rateWait', () => {
  it.each([
    [0, 5],
    [0.5, 4],
    [0.8, 3],
    [1, 2],
    [1.5, 1],
    [3, 0],
  ])('rates a wait of %d times the patience with %d stars', (wait, rating) => {
    expect(rateWait(wait * PATIENCE_DURATION_MS)).toBe(rating)
  })
})

describe('getAveragePatience', () => {
  it('averages only the customers the player is responsible for', () => {
    const customers = [
      buildCustomer(),
      buildCustomer({ waitedMs: PATIENCE_DURATION_MS / 2 }),
      buildCustomer({ status: 'angry', waitedMs: PATIENCE_DURATION_MS }),
      buildCustomer({ status: 'eating' }),
    ]

    expect(getAveragePatience(customers)).toBe(0.75)
  })

  it('counts a customer who lost patience during the shift as zero', () => {
    const lost = buildCustomer({
      status: 'angry',
      waitedMs: PATIENCE_DURATION_MS,
      hasLostPatience: true,
    })

    expect(getAveragePatience([lost, buildCustomer()])).toBe(0.5)
  })

  it('is full when nobody is waiting', () => {
    expect(getAveragePatience([])).toBe(1)
  })
})
