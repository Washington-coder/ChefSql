import { useEffect, useState } from 'react'
import DataTabs from '../../components/DataTabs/DataTabs'
import QueryResult from '../../components/QueryResult/QueryResult'
import SqlEditor from '../../components/SqlEditor/SqlEditor'
import { MAX_HISTORY_ENTRIES, MAX_TABLE_ROWS } from '../../game/config'
import {
  createGameDatabase,
  type GameDatabase,
  type SqlOutcome,
  type TableOverview,
} from '../../game/engine/sqlDatabase'
import { DAY_CONTENT, DAY_IDS, type DayId } from '../../game/levels/dayContent'
import {
  ERROR_EXAMPLES,
  RECIPE_EXAMPLES,
  type ExampleQuery,
} from '../../game/levels/exampleQueries'
import './SandboxScreen.css'

interface SandboxScreenProps {
  onBack: () => void
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; database: GameDatabase; tables: TableOverview[] }

function SandboxScreen({ onBack }: SandboxScreenProps) {
  const [dayId, setDayId] = useState<DayId>(1)
  const [resetCount, setResetCount] = useState(0)

  return (
    <main className="sandbox-screen" data-day={dayId}>
      <header className="sandbox-screen__header">
        <button type="button" className="pixel-button" onClick={onBack}>
          ← Voltar
        </button>
        <h1 className="sandbox-screen__title">Sandbox</h1>
        <button
          type="button"
          className="pixel-button sandbox-screen__reset"
          onClick={() => setResetCount(resetCount + 1)}
        >
          Restaurar dados
        </button>
      </header>

      <div className="sandbox-screen__content">
        <p className="sandbox-screen__intro">
          Sem relógio, sem pontos e sem missões. Teste o que quiser e invente suas receitas: os
          dados daqui não afetam a sua carreira.
        </p>
        <div className="sandbox-screen__days" role="group" aria-label="Dados de qual dia">
          {DAY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="pixel-button"
              aria-pressed={id === dayId}
              onClick={() => setDayId(id)}
            >
              Dia {id}
            </button>
          ))}
        </div>
        {/* A key troca o banco inteiro: outro dia ou os dados originais de novo. */}
        <SandboxKitchen key={`${dayId}-${resetCount}`} dayId={dayId} />
      </div>
    </main>
  )
}

function SandboxKitchen({ dayId }: { dayId: DayId }) {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' })
  const [editorValue, setEditorValue] = useState('')
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const [submissionCount, setSubmissionCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    let openDatabase: GameDatabase | null = null

    createGameDatabase(DAY_CONTENT[dayId].seedSql)
      .then((database) => {
        if (cancelled) {
          database.close()
          return
        }
        openDatabase = database
        setLoadState({
          status: 'ready',
          database,
          tables: database.getTableOverviews(MAX_TABLE_ROWS),
        })
      })
      .catch(() => {
        if (!cancelled) {
          setLoadState({ status: 'error' })
        }
      })

    return () => {
      cancelled = true
      openDatabase?.close()
    }
  }, [dayId])

  if (loadState.status === 'loading') {
    return <p role="status">Preparando o banco da cozinha...</p>
  }
  if (loadState.status === 'error') {
    return <p role="alert">Não foi possível abrir a cozinha. Recarregue a página.</p>
  }
  const { database, tables } = loadState

  function handleSubmit(sql: string) {
    setOutcome(database.runQuery(sql))
    setLoadState({ status: 'ready', database, tables: database.getTableOverviews(MAX_TABLE_ROWS) })
    setHistory([sql, ...history.filter((entry) => entry !== sql)].slice(0, MAX_HISTORY_ENTRIES))
    setSubmissionCount(submissionCount + 1)
  }

  function renderExamples(title: string, examples: ExampleQuery[], tone: string) {
    return (
      <div role="group" aria-label={title}>
        <p className="sandbox-screen__example-title">{title}</p>
        <div className="sandbox-screen__chips">
          {examples.map(({ label, sql }) => (
            <button
              key={label}
              type="button"
              className={`sandbox-screen__chip sandbox-screen__chip--${tone}`}
              onClick={() => setEditorValue(sql)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
      <SqlEditor
        value={editorValue}
        onChange={setEditorValue}
        onSubmit={handleSubmit}
        history={history}
      />
      <DataTabs
        tables={tables}
        resultKey={String(submissionCount)}
        result={
          <QueryResult
            outcome={outcome}
            emptyMessage="Escolha um exemplo ou escreva sua própria consulta."
          />
        }
      />
      <section className="pixel-panel sandbox-screen__examples" aria-label="Exemplos">
        {renderExamples('Consultas deste dia', DAY_CONTENT[dayId].examples, 'ok')}
        {renderExamples('Invente uma receita', RECIPE_EXAMPLES, 'recipe')}
        {renderExamples('Dão erro de propósito', ERROR_EXAMPLES, 'error')}
      </section>
    </>
  )
}

export default SandboxScreen
