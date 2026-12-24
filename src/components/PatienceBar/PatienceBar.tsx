import type { CustomerMood } from '../../game/patience/patience'
import './PatienceBar.css'

interface PatienceBarProps {
  table: number
  mood: CustomerMood
  patienceLeft: number
  /** Para mesas que já têm a barra desenhada na cena: fica só para leitores de tela. */
  isVisuallyHidden?: boolean
}

const MOOD_LABELS: Record<CustomerMood, string> = {
  calm: 'calma',
  waiting: 'esperando',
  angry: 'irritada',
  eating: 'comendo',
}

function PatienceBar({ table, mood, patienceLeft, isVisuallyHidden = false }: PatienceBarProps) {
  const percent = mood === 'eating' ? 100 : Math.round(patienceLeft * 100)

  return (
    <div className={`patience-bar patience-bar--${mood}${isVisuallyHidden ? ' sr-only' : ''}`}>
      <span className="patience-bar__label">Mesa {table}</span>
      <div
        className="patience-bar__track"
        role="progressbar"
        aria-label={`Paciência da mesa ${table}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%, ${MOOD_LABELS[mood]}`}
      >
        <div className="patience-bar__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default PatienceBar
