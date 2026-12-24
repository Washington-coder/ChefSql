import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  createGameDatabase,
  type GameDatabase,
  type SqlOutcome,
  type TableOverview,
} from '../../game/engine/sqlDatabase'
import { DAY_CONTENT, type DayId } from '../../game/levels/dayContent'
import SandboxScreen from './SandboxScreen'

const mockDatabase: GameDatabase = {
  runQuery: vi.fn((sql: string): SqlOutcome => {
    if (sql.includes('geladeiraa')) {
      return {
        status: 'error',
        code: 'unknown_table',
        message: 'Essa tabela não existe na nossa cozinha.',
        detail: 'no such table: geladeiraa',
      }
    }
    return {
      status: 'success',
      result: {
        columns: ['ingrediente', 'quantidade'],
        rows: [
          ['Alface', 10],
          ['Tomate', 12],
        ],
        rowCount: 2,
        truncated: false,
      },
    }
  }),
  attemptQuery: vi.fn(),
  getTableOverviews: vi.fn((): TableOverview[] => [
    {
      name: 'geladeira',
      columns: ['id', 'ingrediente', 'quantidade'],
      rowCount: 12,
      sampleRows: [
        [1, 'Frango', 8],
        [2, 'Carne moída', 5],
      ],
    },
  ]),
  close: vi.fn(),
}

vi.mock('../../game/engine/sqlDatabase', () => ({
  createGameDatabase: vi.fn(() => Promise.resolve(mockDatabase)),
}))

describe('SandboxScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a loading state and then the loaded schema', async () => {
    render(<SandboxScreen onBack={() => {}} />)

    expect(screen.getByText('Preparando o banco da cozinha...')).toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'geladeira' }))
    expect(screen.getByText('geladeira · 12 linhas')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'ingrediente' })).toBeInTheDocument()
  })

  it.each<DayId>([1, 2, 3, 4])('loads the seed and the examples of day %i', async (dayId) => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await user.click(screen.getByRole('button', { name: `Dia ${dayId}` }))
    await screen.findByLabelText('Editor SQL')

    expect(createGameDatabase).toHaveBeenLastCalledWith(DAY_CONTENT[dayId].seedSql)
    for (const example of DAY_CONTENT[dayId].examples) {
      expect(screen.getByRole('button', { name: example.label })).toBeInTheDocument()
    }
  })

  it('closes the database when the player leaves the screen', async () => {
    const { unmount } = render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')
    expect(mockDatabase.close).not.toHaveBeenCalled()

    unmount()

    expect(mockDatabase.close).toHaveBeenCalledTimes(1)
  })

  it('closes a database that only finishes loading after the player left', async () => {
    const { unmount } = render(<SandboxScreen onBack={() => {}} />)

    unmount()

    await waitFor(() => expect(mockDatabase.close).toHaveBeenCalledTimes(1))
  })

  it('runs a query from the editor and shows the result table', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    await user.type(
      screen.getByLabelText('Editor SQL'),
      'SELECT ingrediente, quantidade FROM geladeira',
    )
    await user.click(screen.getByRole('button', { name: 'Executar' }))

    expect(mockDatabase.runQuery).toHaveBeenCalledWith(
      'SELECT ingrediente, quantidade FROM geladeira',
    )
    const resultPanel = within(screen.getByRole('region', { name: 'Resultado' }))
    expect(resultPanel.getByRole('columnheader', { name: 'ingrediente' })).toBeInTheDocument()
    expect(resultPanel.getByRole('cell', { name: 'Alface' })).toBeInTheDocument()
    expect(resultPanel.getByText('2 linhas retornadas.')).toBeInTheDocument()
  })

  it.each([
    [0, 'Comando executado: nenhuma linha afetada.'],
    [1, 'Comando executado: 1 linha afetada.'],
    [3, 'Comando executado: 3 linhas afetadas.'],
  ])('says how many rows a mutation affected (%i)', async (rowCount, message) => {
    const user = userEvent.setup()
    vi.mocked(mockDatabase.runQuery).mockReturnValueOnce({
      status: 'success',
      result: { columns: [], rows: [], rowCount, truncated: false },
    })
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    await user.type(screen.getByLabelText('Editor SQL'), 'UPDATE geladeira SET quantidade = 0')
    await user.click(screen.getByRole('button', { name: 'Executar' }))

    const resultPanel = within(screen.getByRole('region', { name: 'Resultado' }))
    expect(resultPanel.getByText(message)).toBeInTheDocument()
    expect(resultPanel.queryByText(/retornada/)).not.toBeInTheDocument()
  })

  it('refreshes the tables after running a command', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')
    await user.click(screen.getByRole('button', { name: 'geladeira' }))
    expect(screen.getByText('geladeira · 12 linhas')).toBeInTheDocument()
    vi.mocked(mockDatabase.getTableOverviews).mockReturnValueOnce([
      { name: 'geladeira', columns: ['id'], rowCount: 11, sampleRows: [[2]] },
    ])

    await user.type(screen.getByLabelText('Editor SQL'), 'DELETE FROM geladeira WHERE id = 1')
    await user.click(screen.getByRole('button', { name: 'Executar' }))

    await user.click(screen.getByRole('button', { name: 'geladeira' }))
    expect(screen.getByText('geladeira · 11 linhas')).toBeInTheDocument()
  })

  it('shows the friendly error message for a failing query', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    await user.type(screen.getByLabelText('Editor SQL'), 'SELECT * FROM geladeiraa')
    await user.click(screen.getByRole('button', { name: 'Executar' }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('Essa tabela não existe na nossa cozinha.')).toBeInTheDocument()
    expect(screen.getByText('Detalhe: no such table: geladeiraa')).toBeInTheDocument()
  })

  it('re-runs the error animation on every failed submission', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    const input = screen.getByLabelText('Editor SQL')
    const runButton = screen.getByRole('button', { name: 'Executar' })

    await user.type(input, 'SELECT * FROM geladeiraa')
    await user.click(runButton)
    const firstAlert = screen.getByRole('alert')

    await user.clear(input)
    await user.type(input, 'SELECT * FROM geladeiraaa')
    await user.click(runButton)
    const secondAlert = screen.getByRole('alert')

    expect(secondAlert).not.toBe(firstAlert)
    expect(secondAlert).toHaveClass('query-result__error')
  })

  it('fills the editor when an example chip is clicked', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    await user.click(screen.getByRole('button', { name: 'Tabela inexistente' }))

    expect(screen.getByLabelText('Editor SQL')).toHaveValue('SELECT * FROM geladeiraa;')
  })

  it('opens a fresh database when the player restores the data', async () => {
    const user = userEvent.setup()
    render(<SandboxScreen onBack={() => {}} />)
    await screen.findByLabelText('Editor SQL')

    await user.click(screen.getByRole('button', { name: 'Restaurar dados' }))
    await screen.findByLabelText('Editor SQL')

    expect(createGameDatabase).toHaveBeenCalledTimes(2)
    expect(mockDatabase.close).toHaveBeenCalledTimes(1)
  })
})
