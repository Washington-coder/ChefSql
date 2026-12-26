import { ICON_ART } from '../../game/art/icons'
import PixelIcon from '../PixelIcon/PixelIcon'

interface HintButtonProps {
  hintsUsed: number
  hintCount: number
  isDisabled?: boolean
  onReveal: () => void
}

function HintButton({ hintsUsed, hintCount, isDisabled = false, onReveal }: HintButtonProps) {
  const hintsLeft = hintCount - hintsUsed

  return (
    <button
      type="button"
      className="pixel-button hint-button"
      onClick={onReveal}
      disabled={isDisabled || hintsLeft === 0}
      title="Cada dica tira alguns pontos da missão"
    >
      <PixelIcon art={ICON_ART.hint} />
      {hintsLeft === 0 ? 'Sem dicas' : `Dica (${hintsLeft})`}
    </button>
  )
}

export default HintButton
