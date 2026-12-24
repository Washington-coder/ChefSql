import './StarRating.css'

interface StarRatingProps {
  /** Aceita meia estrela: 3.5 mostra três cheias e uma pela metade. */
  value: number
  max: number
  label: string
}

function getStarFrame(value: number, position: number): 'full' | 'half' | 'empty' {
  if (value >= position - 0.25) {
    return 'full'
  }
  return value >= position - 0.75 ? 'half' : 'empty'
}

function StarRating({ value, max, label }: StarRatingProps) {
  return (
    <span className="star-rating" role="img" aria-label={label}>
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className={`star-rating__star star-rating__star--${getStarFrame(value, index + 1)}`}
        />
      ))}
    </span>
  )
}

export default StarRating
