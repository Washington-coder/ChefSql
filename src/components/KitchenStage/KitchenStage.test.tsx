import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createKitchenGame } from '../../game/scene/kitchenGame'
import { sceneEvents } from '../../game/scene/sceneEvents'
import { buildCustomer } from '../../test/customers'
import KitchenStage from './KitchenStage'

vi.mock('../../game/scene/kitchenGame', () => ({ createKitchenGame: vi.fn() }))

const customers = [
  buildCustomer({ id: 1, table: 1 }),
  buildCustomer({ id: 2, table: 2 }),
  buildCustomer({ id: 3, table: 3, status: 'eating' }),
]

describe('KitchenStage', () => {
  const kitchenGame = { setZoom: vi.fn(), destroy: vi.fn() }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(createKitchenGame).mockReturnValue(kitchenGame)
  })

  it('creates the scene with the seated tables and destroys it on leave', async () => {
    const { unmount } = render(<KitchenStage dayId={2} customers={customers} seatedIds={[2]} />)
    await waitFor(() => expect(createKitchenGame).toHaveBeenCalledOnce())

    expect(vi.mocked(createKitchenGame).mock.calls[0][0]).toMatchObject({
      day: 2,
      initialTables: [{ customerId: 2, mood: 'calm', patienceLeft: 1 }],
    })
    unmount()
    expect(kitchenGame.destroy).toHaveBeenCalledOnce()
  })

  it('sends table changes to the scene as events, without creating it again', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<KitchenStage dayId={2} customers={customers} seatedIds={[2]} />)
    await waitFor(() => expect(createKitchenGame).toHaveBeenCalledOnce())
    const unsubscribe = sceneEvents.on('tablesChanged', onChange)

    rerender(<KitchenStage dayId={2} customers={customers} seatedIds={[1]} />)
    unsubscribe()

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      tables: [expect.objectContaining({ customerId: 1 })],
    })
    expect(createKitchenGame).toHaveBeenCalledOnce()
  })

  it('shows the patience of seated tables and of the ones still waiting outside the scene', () => {
    render(<KitchenStage dayId={2} customers={customers} seatedIds={[2]} />)

    expect(screen.getByRole('progressbar', { name: 'Paciência da mesa 1' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Paciência da mesa 2' })).toBeInTheDocument()
    expect(screen.queryByRole('progressbar', { name: 'Paciência da mesa 3' })).toBeNull()
  })

  it('keeps the game playable when the scene cannot be drawn', async () => {
    vi.mocked(createKitchenGame).mockImplementation(() => {
      throw new Error('no WebGL')
    })
    render(<KitchenStage dayId={2} customers={customers} seatedIds={[2]} />)

    expect(await screen.findByText(/você pode continuar jogando/)).toBeInTheDocument()
  })
})
