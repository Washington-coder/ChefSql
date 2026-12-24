import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PatienceBar from './PatienceBar'

describe('PatienceBar', () => {
  it('announces how much patience the table still has', () => {
    render(<PatienceBar table={7} mood="waiting" patienceLeft={0.424} />)

    const bar = screen.getByRole('progressbar', { name: 'Paciência da mesa 7' })
    expect(bar).toHaveAttribute('aria-valuenow', '42')
    expect(bar).toHaveAttribute('aria-valuetext', '42%, esperando')
  })

  it('is empty for an angry table and full for one that is eating', () => {
    render(
      <>
        <PatienceBar table={1} mood="angry" patienceLeft={0} />
        <PatienceBar table={2} mood="eating" patienceLeft={0.3} />
      </>,
    )

    expect(screen.getByRole('progressbar', { name: /mesa 1/ })).toHaveAttribute(
      'aria-valuetext',
      '0%, irritada',
    )
    expect(screen.getByRole('progressbar', { name: /mesa 2/ })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
  })
})
