import { isWaitingForFood, rateWait, type Customer } from './patience'

/** Ordem de atendimento: irritados, depois VIPs, depois quem espera há mais tempo (menor mesa). */
export function getServiceQueue(customers: Customer[]): Customer[] {
  const isAngry = ({ status }: Customer) => Number(status === 'angry')
  return customers
    .filter(isWaitingForFood)
    .sort(
      (a, b) => isAngry(b) - isAngry(a) || Number(b.isVip) - Number(a.isVip) || a.table - b.table,
    )
}

/** Serve mesas suficientes para que a última missão do dia termine com todos atendidos. */
export function serveNextCustomers(
  customers: Customer[],
  missionsLeft: number,
): { customers: Customer[]; servedIds: number[] } {
  const queue = getServiceQueue(customers)
  const servedIds = queue
    .slice(0, Math.ceil(queue.length / Math.max(1, missionsLeft)))
    .map(({ id }) => id)

  return {
    servedIds,
    customers: customers.map((customer) =>
      servedIds.includes(customer.id)
        ? { ...customer, status: 'eating', rating: rateWait(customer.waitedMs) }
        : customer,
    ),
  }
}

/** Escolhe quem aparece na cena. Quem já comeu dá lugar a quem ainda espera fora dela. */
export function fillSeats(seatedIds: number[], customers: Customer[], seatCount: number): number[] {
  const queueIds = getServiceQueue(customers).map(({ id }) => id)
  const eatingIds = customers.filter(({ status }) => status === 'eating').map(({ id }) => id)
  const newcomers = [...queueIds, ...(seatedIds.length === 0 ? eatingIds : [])].filter(
    (id) => !seatedIds.includes(id),
  )

  return Array.from({ length: seatCount }, (_, seat) => {
    const seatedId = seatedIds.at(seat)
    return seatedId !== undefined && queueIds.includes(seatedId)
      ? seatedId
      : (newcomers.shift() ?? seatedId)
  }).filter((id) => id !== undefined)
}
