import type { Mission } from '../../game/levels/mission'
import ChefPortrait from '../ChefPortrait/ChefPortrait'
import HintButton from '../HintButton/HintButton'
import './MissionPanel.css'

interface MissionPanelProps {
  mission: Mission
  missionNumber: number
  missionCount: number
  hintsUsed: number
  /** Pontos da missão recém-cumprida, ou null enquanto ela está em andamento. */
  earnedPoints: number | null
  onRevealHint: () => void
  onNext: () => void
}

function MissionPanel({
  mission,
  missionNumber,
  missionCount,
  hintsUsed,
  earnedPoints,
  onRevealHint,
  onNext,
}: MissionPanelProps) {
  const isCompleted = earnedPoints !== null
  const isLastMission = missionNumber === missionCount

  return (
    <section
      className={`mission-panel${isCompleted ? ' mission-panel--completed' : ''}`}
      aria-label="Missão"
    >
      <ChefPortrait scale={3} isHappy={isCompleted} className="mission-panel__chef" />
      <div className="mission-panel__text" aria-live="polite">
        <p className="mission-panel__label">
          {isCompleted ? 'Pedido pronto!' : `Missão ${missionNumber}/${missionCount}`}
        </p>
        {hintsUsed > 0 && !isCompleted ? (
          // As dicas tomam o lugar da história para o balão não empurrar o editor para fora da tela.
          <ol className="mission-panel__hints" aria-label="Dicas">
            {mission.hints.slice(0, hintsUsed).map((hint, index) => (
              <li key={hint}>
                <strong>{index + 1}.</strong> {hint}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mission-panel__story">
            {isCompleted ? 'Isso mesmo! A cozinha agradece.' : mission.story}
          </p>
        )}
        <p className="mission-panel__objective">
          {isCompleted ? `+${earnedPoints} pontos` : mission.objective}
        </p>
      </div>
      {isCompleted ? (
        <button
          type="button"
          className="pixel-button pixel-button--primary mission-panel__next"
          onClick={onNext}
          // O editor fica bloqueado neste momento, e o próximo passo natural é este botão.
          autoFocus
        >
          {isLastMission ? 'Fechar o dia' : 'Próxima missão'}
        </button>
      ) : (
        <HintButton
          hintsUsed={hintsUsed}
          hintCount={mission.hints.length}
          onReveal={onRevealHint}
        />
      )}
    </section>
  )
}

export default MissionPanel
