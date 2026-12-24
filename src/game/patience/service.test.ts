import { describe, expect, it } from 'vitest'
import { buildCustomer } from '../../test/customers'
import { fillSeats, getServiceQueue, serveNextCustomers } from './service'

const vip = buildCustomer({ id: 3, table: 3, isVip: true })
const angry = buildCustomer({ id: 4, table: 4, status: 'angry' })
const eating = buildCustomer({ id: 5, table: 5, status: 'eating' })
const undecided = buildCustomer({ id: 6, table: 6, dish: null })
const regulars = [buildCustomer({ id: 1, table: 1 }), buildCustomer({ id: 2, table: 2 })]
const everyone = [...regulars, vip, angry, eating, undecided]

describe('getServiceQueue', () => {
  it('puts angry customers first, then VIPs, then the others by table', () => {
    expect(getServiceQueue(everyone).map(({ id }) => id)).toEqual([4, 3, 1, 2])
  })
})

describe('serveNextCustomers', () => {
  it('serves the front of the queue and records the rating', () => {
    const { customers, servedIds } = serveNextCustomers(everyone, 4)

    expect(servedIds).toEqual([4])
    expect(customers.find(({ id }) => id === 4)).toMatchObject({ status: 'eating', rating: 5 })
  })

  it.each([1, 2, 3, 4, 5])('leaves nobody waiting after %i missions', (missionCount) => {
    let customers = everyone
    for (let missionsLeft = missionCount; missionsLeft > 0; missionsLeft -= 1) {
      customers = serveNextCustomers(customers, missionsLeft).customers
    }

    expect(getServiceQueue(customers)).toEqual([])
  })
})

describe('fillSeats', () => {
  it('starts with the front of the queue', () => {
    expect(fillSeats([], everyone, 2)).toEqual([4, 3])
  })

  it('completes the first seats with customers who are already eating', () => {
    expect(fillSeats([], [regulars[0], eating], 4)).toEqual([1, 5])
  })

  it('gives the seat of a served customer to the next one, without moving the others', () => {
    const { customers } = serveNextCustomers(everyone, 4)

    expect(fillSeats([4, 3], customers, 2)).toEqual([1, 3])
  })

  it('keeps served customers seated when nobody else is waiting', () => {
    expect(fillSeats([5], [eating], 1)).toEqual([5])
  })
})
