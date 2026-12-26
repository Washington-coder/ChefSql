import ChefPortrait from '../../components/ChefPortrait/ChefPortrait'
import StarRating from '../../components/StarRating/StarRating'
import { MAX_RATING, MAX_STARS } from '../../game/config'
import { DAY_CONTENT, type DayId } from '../../game/levels/dayContent'
import type { DayResult } from '../../game/store/gameStore'
import './ResultScreen.css'

interface ResultScreenProps {
  result: DayResult
  /** null depois do último dia. */
  nextDayId: DayId | null
  onNextDay: (dayId: DayId) => void
  onReplay: () => void
  onBackToMap: () => void
}

function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function ResultScreen({ result, nextDayId, onNextDay, onReplay, onBackToMap }: ResultScreenProps) {
  const { dayId, score, stars, averageRating, ratings, angryCustomerCount, missions } = result

  return (
    <main className="result-screen" data-day={dayId}>
      <ChefPortrait scale={5} isHappy className="result-screen__chef" />
      <section className="pixel-panel result-screen__panel" aria-labelledby="result-title">
        <h1 id="result-title" className="result-screen__title">
          Dia {dayId} · {DAY_CONTENT[dayId].title}
        </h1>
        <p className="result-screen__subtitle">
          {nextDayId === null
            ? 'Banquete servido! Você completou a carreira de Chef SQL.'
            : 'Expediente encerrado!'}
        </p>

        <div className="result-screen__stars">
          <StarRating
            value={stars}
            max={MAX_STARS}
            label={`${stars} de ${MAX_STARS} estrelas`}
            scale={6}
          />
        </div>
        <p className="result-screen__score">{score} pontos</p>

        <section className="result-screen__section" aria-label="Avaliação dos clientes">
          <h2 className="result-screen__section-title">Avaliação dos clientes</h2>
          {averageRating === null ? (
            <p>Nenhum cliente avaliou hoje.</p>
          ) : (
            <>
              <p className="result-screen__average">
                <StarRating
                  value={averageRating}
                  max={MAX_RATING}
                  label={`Média de ${averageRating.toLocaleString('pt-BR')} de ${MAX_RATING}`}
                />
                <span>{averageRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}</span>
              </p>
              <ul className="result-screen__ratings">
                {ratings.map(({ table, rating }) => (
                  <li key={table}>
                    Mesa {table}: {rating}/{MAX_RATING}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="result-screen__angry">
            {angryCustomerCount === 0
              ? 'Ninguém perdeu a paciência no seu turno.'
              : `${formatCount(angryCustomerCount, 'mesa perdeu', 'mesas perderam')} a paciência.`}
          </p>
        </section>

        <section className="result-screen__section" aria-label="Missões do dia">
          <h2 className="result-screen__section-title">Missões do dia</h2>
          <ol className="result-screen__missions">
            {missions.map(({ objective, mistakes, hintsUsed, score: missionScore }) => (
              <li key={objective}>
                <span>{objective}</span>
                <span className="result-screen__mission-detail">
                  {mistakes === 0
                    ? 'Acertou de primeira'
                    : `Acertou depois de ${formatCount(mistakes, 'erro', 'erros')}`}
                  {hintsUsed > 0 ? ` · ${formatCount(hintsUsed, 'dica', 'dicas')}` : ''}
                  {` · ${missionScore} pontos`}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div className="result-screen__actions">
          <button type="button" className="pixel-button" onClick={onReplay}>
            Jogar de novo
          </button>
          <button
            type="button"
            className={`pixel-button${nextDayId === null ? ' pixel-button--primary' : ''}`}
            onClick={onBackToMap}
          >
            Mapa da carreira
          </button>
          {nextDayId !== null ? (
            <button
              type="button"
              className="pixel-button pixel-button--primary"
              onClick={() => onNextDay(nextDayId)}
            >
              Próximo dia
            </button>
          ) : null}
        </div>
      </section>
    </main>
  )
}

export default ResultScreen
