import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PATIENCE_DURATION_MS } from '../../game/config'
import {
  createGameDatabase,
  type CellValue,
  type GameDatabase,
  type SqlOutcome,
} from '../../game/engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS } from '../../game/levels/dayContent'
import { useGameStore } from '../../game/store/gameStore'
import { useProgressStore } from '../../game/store/progressStore'
import GameScreen from './GameScreen'

vi.mock('../../components/KitchenStage/KitchenStage', () => ({ default: () => null }))
vi.mock('../../game/engine/sqlDatabase', () => ({ createGameDatabase: vi.fn() }))

function buildOutcome(columns: string[], rows: CellValue[][]): SqlOutcome {
  return { status: 'success', result: { columns, rows, rowCount: rows.length, truncated: false } }
}

// O sql.js de verdade é coberto por gameStore.test.ts. Aqui só uma consulta contém a resposta certa.
function answer(sql: string): SqlOutcome {
  if (sql.includes('EXISTS')) {
    return buildOutcome([], [[1, 1, 2, 'esperando', 'Salada caprese', 0]])
  }
  if (sql.includes('geladeiraa')) {
    return {
      status: 'error',
      code: 'unknown_table',
      message: 'Essa tabela não existe na nossa cozinha.',
      detail: 'no such table: geladeiraa',
    }
  }
  return sql.includes('errada')
    ? buildOutcome(['id'], [])
    : buildOutcome(['ingrediente'], [['Alface']])
}

const mockDatabase: GameDatabase = {
  runQuery: vi.fn(answer),
  attemptQuery: vi.fn((sql: string) => ({ outcome: answer(sql), wereChangesKept: false })),
  getTableOverviews: vi.fn(() => [
    { name: 'geladeira', columns: ['id'], rowCount: 1, sampleRows: [[1]] },
  ]),
  close: vi.fn(),
}

async function renderGame() {
  const onExit = vi.fn()
  const onFinish = vi.fn()
  const view = render(<GameScreen dayId={1} onExit={onExit} onFinish={onFinish} />)
  const editor = await screen.findByLabelText('Editor SQL')
  return { ...view, editor, onExit, onFinish }
}

function submit(sql: string) {
  fireEvent.change(screen.getByLabelText('Editor SQL'), { target: { value: sql } })
  fireEvent.click(screen.getByRole('button', { name: 'Executar' }))
}

describe('GameScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(createGameDatabase).mockResolvedValue(mockDatabase)
    useProgressStore.setState({ progress: {} })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it.each(DAY_IDS)('loads the seed and the first mission of day %i', async (dayId) => {
    render(<GameScreen dayId={dayId} onExit={() => {}} onFinish={() => {}} />)
    expect(screen.getByText('Preparando o banco da cozinha...')).toBeInTheDocument()

    expect(await screen.findByText(DAY_CONTENT[dayId].missions[0].objective)).toBeInTheDocument()
    expect(createGameDatabase).toHaveBeenCalledWith(DAY_CONTENT[dayId].seedSql)
  })

  it('offers another try when the database does not load', async () => {
    const user = userEvent.setup()
    vi.mocked(createGameDatabase).mockRejectedValueOnce(new Error('offline'))
    render(<GameScreen dayId={1} onExit={() => {}} onFinish={() => {}} />)

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByLabelText('Editor SQL')).toBeInTheDocument()
  })

  it('closes the database when the player leaves the screen', async () => {
    const { unmount } = await renderGame()

    unmount()

    expect(mockDatabase.close).toHaveBeenCalledOnce()
  })

  it('shows the friendly error of a query that does not run', async () => {
    await renderGame()

    submit('SELECT * FROM geladeiraa')

    expect(screen.getByRole('alert')).toHaveTextContent('Essa tabela não existe na nossa cozinha.')
    expect(screen.getByText('Detalhe: no such table: geladeiraa')).toBeInTheDocument()
  })

  it('explains why a valid query is not the answer, on every submission', async () => {
    await renderGame()

    submit('SELECT errada')
    const firstAlert = screen.getByRole('alert')
    expect(firstAlert).toHaveTextContent('Sua consulta trouxe 0 linhas')
    submit('SELECT errada')

    expect(screen.getByRole('alert')).not.toBe(firstAlert)
  })

  it('goes to the next mission with an empty and focused editor', async () => {
    const user = userEvent.setup()
    await renderGame()

    submit('SELECT * FROM geladeira')
    await user.click(screen.getByRole('button', { name: 'Próxima missão' }))

    expect(screen.getByText('Missão 2/4')).toBeInTheDocument()
    expect(screen.getByLabelText('Editor SQL')).toHaveValue('')
    expect(screen.getByLabelText('Editor SQL')).toHaveFocus()
  })

  it('brings back an earlier query from the history', async () => {
    const user = userEvent.setup()
    await renderGame()
    expect(screen.getByRole('button', { name: 'Histórico' })).toBeDisabled()

    submit('SELECT errada')
    fireEvent.change(screen.getByLabelText('Editor SQL'), { target: { value: '' } })
    await user.click(screen.getByRole('button', { name: 'Histórico' }))
    await user.click(screen.getByRole('button', { name: 'SELECT errada' }))

    expect(screen.getByLabelText('Editor SQL')).toHaveValue('SELECT errada')
  })

  it('finishes the day once, and does not finish the next visit on arrival', async () => {
    const { onFinish, unmount } = await renderGame()
    for (let mission = 1; mission <= 4; mission += 1) {
      submit('SELECT * FROM geladeira')
      fireEvent.click(screen.getByRole('button', { name: /Próxima missão|Fechar o dia/ }))
    }
    expect(onFinish).toHaveBeenCalledOnce()
    expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ dayId: 1, stars: 3 }))
    unmount()

    const secondVisit = await renderGame()

    expect(secondVisit.onFinish).not.toHaveBeenCalled()
  })

  it('pauses the game and resumes it with Escape', async () => {
    const user = userEvent.setup()
    await renderGame()

    await user.click(screen.getByRole('button', { name: 'Pausar' }))
    expect(screen.getByRole('dialog', { name: 'Cozinha pausada' })).toBeInTheDocument()
    expect(useGameStore.getState().phase).toBe('paused')
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useGameStore.getState().phase).toBe('playing')
  })

  it('makes customers lose patience only while the window has focus', async () => {
    vi.useFakeTimers()
    render(<GameScreen dayId={1} onExit={() => {}} onFinish={() => {}} />)
    await act(() => vi.advanceTimersByTimeAsync(0))
    const getStatus = () => useGameStore.getState().customers[0].status

    fireEvent.blur(window)
    act(() => void vi.advanceTimersByTime(2 * PATIENCE_DURATION_MS))
    expect(getStatus()).toBe('waiting')

    fireEvent.focus(window)
    act(() => void vi.advanceTimersByTime(PATIENCE_DURATION_MS))
    expect(getStatus()).toBe('angry')
  })
})
