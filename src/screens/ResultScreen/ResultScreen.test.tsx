import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { DayResult } from '../../game/store/gameStore'
import ResultScreen from './ResultScreen'

const result: DayResult = {
  dayId: 2,
  score: 540,
  stars: 2,
  averageRating: 3.5,
  ratings: [
    { table: 3, rating: 2 },
    { table: 4, rating: 5 },
  ],
  angryCustomerCount: 1,
  missions: [
    { objective: 'Conte as mesas', mistakes: 0, hintsUsed: 0, score: 200 },
    { objective: 'Some as pessoas', mistakes: 2, hintsUsed: 1, score: 145 },
  ],
}

function renderResult(props: Partial<Parameters<typeof ResultScreen>[0]> = {}) {
  const actions = { onNextDay: vi.fn(), onReplay: vi.fn(), onBackToMap: vi.fn() }
  render(<ResultScreen result={result} nextDayId={3} {...actions} {...props} />)
  return { user: userEvent.setup(), ...actions }
}

describe('ResultScreen', () => {
  it('shows the score, the stars and the average rating', () => {
    renderResult()

    expect(screen.getByText('540 pontos')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '2 de 3 estrelas' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Média de 3,5 de 5' })).toBeInTheDocument()
    expect(screen.getByText('Mesa 3: 2/5')).toBeInTheDocument()
    expect(screen.getByText('1 mesa perdeu a paciência.')).toBeInTheDocument()
  })

  it('sums up the mistakes and hints of each mission', () => {
    renderResult()

    expect(screen.getByText('Acertou de primeira · 200 pontos')).toBeInTheDocument()
    expect(screen.getByText('Acertou depois de 2 erros · 1 dica · 145 pontos')).toBeInTheDocument()
  })

  it('goes to the next day, replays or returns to the map', async () => {
    const { user, onNextDay, onReplay, onBackToMap } = renderResult()

    await user.click(screen.getByRole('button', { name: 'Próximo dia' }))
    await user.click(screen.getByRole('button', { name: 'Jogar de novo' }))
    await user.click(screen.getByRole('button', { name: 'Mapa da carreira' }))

    expect(onNextDay).toHaveBeenCalledExactlyOnceWith(3)
    expect(onReplay).toHaveBeenCalledOnce()
    expect(onBackToMap).toHaveBeenCalledOnce()
  })

  it('ends the career after the last day', () => {
    renderResult({ nextDayId: null })

    expect(screen.getByText(/completou a carreira/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Próximo dia' })).not.toBeInTheDocument()
  })
})
