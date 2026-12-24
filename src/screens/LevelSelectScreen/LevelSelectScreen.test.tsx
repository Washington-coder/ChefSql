import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useProgressStore } from '../../game/store/progressStore'
import LevelSelectScreen from './LevelSelectScreen'

describe('LevelSelectScreen', () => {
  beforeEach(() => {
    useProgressStore.setState({ progress: {} })
  })

  it('unlocks only the first day in a new career', () => {
    render(<LevelSelectScreen onBack={() => {}} onSelectDay={() => {}} />)

    expect(screen.getByRole('button', { name: /^dia 1/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /termine o dia 1/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /termine o dia 3/i })).toBeDisabled()
  })

  it('shows the stars, the points and the rating of a finished day and unlocks the next', () => {
    useProgressStore.setState({ progress: { 1: { stars: 2, score: 540, averageRating: 3.5 } } })
    render(<LevelSelectScreen onBack={() => {}} onSelectDay={() => {}} />)

    expect(screen.getByRole('img', { name: '2 de 3 estrelas' })).toBeInTheDocument()
    expect(screen.getByText('540 pontos · clientes 3,5/5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^dia 2/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /termine o dia 2/i })).toBeDisabled()
  })

  it('renders the four work days', () => {
    render(<LevelSelectScreen onBack={() => {}} onSelectDay={() => {}} />)

    expect(screen.getByRole('button', { name: /^dia 1/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^dia 2/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^dia 3/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dia 4/i })).toBeInTheDocument()
  })

  it('calls onSelectDay with the day id when a day card is clicked', async () => {
    const user = userEvent.setup()
    const onSelectDay = vi.fn()
    render(<LevelSelectScreen onBack={() => {}} onSelectDay={onSelectDay} />)

    await user.click(screen.getByRole('button', { name: /^dia 1/i }))

    expect(onSelectDay).toHaveBeenCalledTimes(1)
    expect(onSelectDay).toHaveBeenCalledWith(1)
  })

  it('calls onBack when the Voltar button is clicked', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<LevelSelectScreen onBack={onBack} onSelectDay={() => {}} />)

    await user.click(screen.getByRole('button', { name: /voltar/i }))

    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
