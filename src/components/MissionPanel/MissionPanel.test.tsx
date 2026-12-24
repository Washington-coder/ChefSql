import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DAY_CONTENT } from '../../game/levels/dayContent'
import MissionPanel from './MissionPanel'

const mission = DAY_CONTENT[1].missions[0]

function renderPanel(props: Partial<Parameters<typeof MissionPanel>[0]> = {}) {
  const onRevealHint = vi.fn()
  const onNext = vi.fn()
  render(
    <MissionPanel
      mission={mission}
      missionNumber={1}
      missionCount={4}
      hintsUsed={0}
      earnedPoints={null}
      onRevealHint={onRevealHint}
      onNext={onNext}
      {...props}
    />,
  )
  return { user: userEvent.setup(), onRevealHint, onNext }
}

describe('MissionPanel', () => {
  it('shows the story, the objective and the progress', () => {
    renderPanel()

    expect(screen.getByText('Missão 1/4')).toBeInTheDocument()
    expect(screen.getByText(mission.story)).toBeInTheDocument()
    expect(screen.getByText(mission.objective)).toBeInTheDocument()
  })

  it('reveals only the hints already used and says how many are left', async () => {
    const { user, onRevealHint } = renderPanel({ hintsUsed: 1 })

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('listitem')).toHaveTextContent(mission.hints[0])
    await user.click(screen.getByRole('button', { name: 'Dica (2)' }))
    expect(onRevealHint).toHaveBeenCalledOnce()
  })

  it('disables the button when the hints run out', () => {
    renderPanel({ hintsUsed: mission.hints.length })

    expect(screen.getByRole('button', { name: 'Sem dicas' })).toBeDisabled()
  })

  it('celebrates a completed mission and focuses the button to go on', async () => {
    const { user, onNext } = renderPanel({ earnedPoints: 185 })

    expect(screen.getByText('+185 pontos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Próxima missão' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onNext).toHaveBeenCalledOnce()
  })

  it('closes the day after the last mission', () => {
    renderPanel({ earnedPoints: 185, missionNumber: 4 })

    expect(screen.getByRole('button', { name: 'Fechar o dia' })).toBeInTheDocument()
  })
})
