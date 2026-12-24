import { useCallback, useState } from 'react'
import { DAY_IDS, type DayId } from './game/levels/dayContent'
import type { DayResult } from './game/store/gameStore'
import GameScreen from './screens/GameScreen/GameScreen'
import LevelSelectScreen from './screens/LevelSelectScreen/LevelSelectScreen'
import ResultScreen from './screens/ResultScreen/ResultScreen'
import SandboxScreen from './screens/SandboxScreen/SandboxScreen'
import TitleScreen from './screens/TitleScreen/TitleScreen'

type Screen =
  | { name: 'title' | 'levelSelect' | 'sandbox' }
  | { name: 'game'; dayId: DayId }
  | { name: 'result'; result: DayResult }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'title' })

  function playDay(dayId: DayId) {
    setScreen({ name: 'game', dayId })
  }

  const showResult = useCallback((result: DayResult) => setScreen({ name: 'result', result }), [])

  switch (screen.name) {
    case 'levelSelect':
      return <LevelSelectScreen onBack={() => setScreen({ name: 'title' })} onSelectDay={playDay} />
    case 'game':
      return (
        <GameScreen
          key={screen.dayId}
          dayId={screen.dayId}
          onExit={() => setScreen({ name: 'levelSelect' })}
          onFinish={showResult}
        />
      )
    case 'result': {
      const { dayId } = screen.result
      return (
        <ResultScreen
          result={screen.result}
          nextDayId={DAY_IDS.find((id) => id > dayId) ?? null}
          onNextDay={playDay}
          onReplay={() => playDay(dayId)}
          onBackToMap={() => setScreen({ name: 'levelSelect' })}
        />
      )
    }
    case 'sandbox':
      return <SandboxScreen onBack={() => setScreen({ name: 'title' })} />
    case 'title':
      return (
        <TitleScreen
          onPlay={() => setScreen({ name: 'levelSelect' })}
          onSandbox={() => setScreen({ name: 'sandbox' })}
        />
      )
  }
}

export default App
