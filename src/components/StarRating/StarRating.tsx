import { ICON_ART } from '../../game/art/icons'
import PixelIcon from '../PixelIcon/PixelIcon'
import './StarRating.css'

interface StarRatingProps {
  /** Aceita meia estrela: 3.5 mostra três cheias e uma pela metade. */
  value: number
  max: number
  label: string
  /** Pixels do CSS para cada pixel da estrela. */
  scale?: number
}

const STAR_ART = {
  full: ICON_ART.star,
  half: ICON_ART['star-half'],
  empty: ICON_ART['star-empty'],
}

function getStarFrame(value: number, position: number): keyof typeof STAR_ART {
  if (value >= position - 0.25) {
    return 'full'
  }
  return value >= position - 0.75 ? 'half' : 'empty'
}

function StarRating({ value, max, label, scale = 2 }: StarRatingProps) {
  return (
    <span className="star-rating" role="img" aria-label={label}>
      {Array.from({ length: max }, (_, index) => (
        <PixelIcon
          key={index}
          art={STAR_ART[getStarFrame(value, index + 1)]}
          scale={scale}
          className="star-rating__star"
        />
      ))}
    </span>
  )
}

export default StarRating
