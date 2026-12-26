import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PIXEL_COLORS } from '../../game/art/colors'
import StarRating from './StarRating'

function getStarFills(star: Element): Set<string | null> {
  return new Set([...star.querySelectorAll('rect')].map((rect) => rect.getAttribute('fill')))
}

describe('StarRating', () => {
  it('draws full, half and empty stars for the value', () => {
    render(<StarRating value={1.5} max={3} label="1,5 de 3 estrelas" />)

    const rating = screen.getByRole('img', { name: '1,5 de 3 estrelas' })
    const [full, half, empty] = [...rating.children].map(getStarFills)

    expect(rating.children).toHaveLength(3)
    expect(full).toEqual(new Set([PIXEL_COLORS.y]))
    expect(empty).toEqual(new Set([PIXEL_COLORS.E]))
    expect(half).toEqual(new Set([PIXEL_COLORS.y, PIXEL_COLORS.E]))
  })
})
