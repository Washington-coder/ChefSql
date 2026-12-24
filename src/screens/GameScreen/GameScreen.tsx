import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import DataTabs from '../../components/DataTabs/DataTabs'
import KitchenStage from '../../components/KitchenStage/KitchenStage'
import MissionPanel from '../../components/MissionPanel/MissionPanel'
import QueryResult from '../../components/QueryResult/QueryResult'
import SqlEditor from '../../components/SqlEditor/SqlEditor'
import { DAY_CONTENT, type DayId } from '../../game/levels/dayContent'
import { getDayResult, getDayScore, useGameStore, type DayResult } from '../../game/store/gameStore'
import './GameScreen.css'
import PauseDialog from './PauseDialog'
import { usePatienceTimer } from './usePatienceTimer'

interface GameScreenProps {
  dayId: DayId
  onExit: () => void
  onFinish: (result: DayResult) => void
}

function GameScreen({ dayId, onExit, onFinish }: GameScreenProps) {
  const phase = useGameStore((state) => state.phase)
  const score = useGameStore(getDayScore)
  const { startDay, leaveDay, waitCustomers, pauseGame } = useGameStore(
    useShallow(({ startDay, leaveDay, waitCustomers, pauseGame }) => ({
      startDay,
      leaveDay,
      waitCustomers,
      pauseGame,
    })),
  )
  const { title } = DAY_CONTENT[dayId]

  useEffect(() => {
    void startDay(dayId)
    return leaveDay
  }, [dayId, startDay, leaveDay])

  usePatienceTimer(waitCustomers)

  useEffect(() => {
    if (phase === 'dayCompleted') {
      onFinish(getDayResult(useGameStore.getState()))
    }
  }, [phase, onFinish])

  return (
    <main className="game-screen">
      <header className="game-screen__header">
        <div className="game-screen__header-buttons">
          <button type="button" className="pixel-button" onClick={onExit}>
            ← Sair
          </button>
          <button
            type="button"
            className="pixel-button"
            onClick={pauseGame}
            disabled={phase !== 'playing'}
          >
            Pausar
          </button>
        </div>
        <h1 className="game-screen__title">
          Dia {dayId} · {title}
        </h1>
        <p className="game-screen__score">{score} pts</p>
      </header>

      {phase === 'loading' ? (
        <p className="game-screen__notice" role="status">
          Preparando o banco da cozinha...
        </p>
      ) : phase === 'loadError' ? (
        <div className="game-screen__notice" role="alert">
          <p>Não foi possível abrir a cozinha. Confira sua internet e tente de novo.</p>
          <button type="button" className="pixel-button" onClick={() => void startDay(dayId)}>
            Tentar de novo
          </button>
        </div>
      ) : (
        <GameBoard dayId={dayId} onExit={onExit} />
      )}
    </main>
  )
}

function GameBoard({ dayId, onExit }: Pick<GameScreenProps, 'dayId' | 'onExit'>) {
  const [editorValue, setEditorValue] = useState('')
  const game = useGameStore()
  const { missions } = DAY_CONTENT[dayId]
  const mission = missions[game.missionIndex]
  const { evaluation } = game
  const isCompleted = game.phase === 'missionCompleted' || game.phase === 'dayCompleted'

  function handleNext() {
    setEditorValue('')
    game.nextMission()
  }

  return (
    <>
      <div className="game-screen__mission">
        <MissionPanel
          mission={mission}
          missionNumber={game.missionIndex + 1}
          missionCount={missions.length}
          hintsUsed={game.hintsUsed}
          earnedPoints={isCompleted ? (game.completedMissions.at(-1)?.score ?? 0) : null}
          onRevealHint={game.revealHint}
          onNext={handleNext}
        />
      </div>

      <KitchenStage dayId={dayId} customers={game.customers} seatedIds={game.seatedIds} />

      <div className="game-screen__workbench">
        <SqlEditor
          // Cada missão começa com o editor limpo e com o cursor nele.
          key={game.missionIndex}
          value={editorValue}
          onChange={setEditorValue}
          onSubmit={game.submitQuery}
          history={game.history}
          autoFocus
        />
        <DataTabs
          tables={game.tables}
          resultKey={String(game.submissionCount)}
          highlightedRows={game.tableChange}
          result={
            <QueryResult
              outcome={evaluation?.outcome ?? null}
              mismatchMessage={evaluation?.isCorrect === false ? evaluation.message : undefined}
              emptyMessage="O resultado da sua próxima consulta aparece aqui."
            />
          }
        />
      </div>

      {game.phase === 'paused' ? <PauseDialog onResume={game.resumeGame} onExit={onExit} /> : null}
    </>
  )
}

export default GameScreen
