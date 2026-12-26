import ScenePreview from '../../components/ScenePreview/ScenePreview'
import StarRating from '../../components/StarRating/StarRating'
import { MAX_RATING, MAX_STARS } from '../../game/config'
import { DAY_CONTENT, DAY_IDS, type DayId } from '../../game/levels/dayContent'
import { isDayUnlocked, useProgressStore } from '../../game/store/progressStore'
import './LevelSelectScreen.css'

interface LevelSelectScreenProps {
  onBack: () => void
  onSelectDay: (dayId: DayId) => void
}

function LevelSelectScreen({ onBack, onSelectDay }: LevelSelectScreenProps) {
  const progress = useProgressStore((state) => state.progress)

  return (
    <main className="level-select-screen">
      <header className="level-select-screen__header">
        <button
          type="button"
          className="pixel-button level-select-screen__back-button"
          onClick={onBack}
        >
          ← Voltar
        </button>
        <h1 className="level-select-screen__title">Mapa da Carreira</h1>
        <span className="level-select-screen__spacer" aria-hidden="true" />
      </header>

      <section className="level-select-screen__grid" aria-label="Dias de trabalho">
        {DAY_IDS.map((dayId) => {
          const { title, place, focus } = DAY_CONTENT[dayId]
          const record = progress[dayId]
          const isUnlocked = isDayUnlocked(progress, dayId)
          return (
            <button
              key={dayId}
              type="button"
              className="pixel-panel level-select-screen__card"
              data-day={dayId}
              disabled={!isUnlocked}
              onClick={() => onSelectDay(dayId)}
            >
              <ScenePreview dayId={dayId} scale={2} className="level-select-screen__card-scene" />
              <span className="level-select-screen__card-text">
                <span className="level-select-screen__card-day">Dia {dayId}</span>
                <span className="level-select-screen__card-title">
                  {title} · {place}
                </span>
                <span className="level-select-screen__card-focus">{focus}</span>
                {isUnlocked ? (
                  <StarRating
                    value={record?.stars ?? 0}
                    max={MAX_STARS}
                    label={`${record?.stars ?? 0} de ${MAX_STARS} estrelas`}
                  />
                ) : (
                  <span className="level-select-screen__card-status">
                    Bloqueado: termine o dia {dayId - 1}
                  </span>
                )}
                {record !== undefined ? (
                  <span className="level-select-screen__card-status">
                    {record.score} pontos
                    {record.averageRating !== null
                      ? ` · clientes ${record.averageRating.toLocaleString('pt-BR')}/${MAX_RATING}`
                      : ''}
                  </span>
                ) : null}
              </span>
            </button>
          )
        })}
      </section>

      <footer className="level-select-screen__footer">
        Escolha um dia para começar seu expediente.
      </footer>
    </main>
  )
}

export default LevelSelectScreen
