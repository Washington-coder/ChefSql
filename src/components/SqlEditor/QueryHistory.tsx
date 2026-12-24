import { useState } from 'react'

interface QueryHistoryProps {
  /** Da consulta mais recente para a mais antiga. */
  queries: string[]
  onChoose: (sql: string) => void
}

function QueryHistory({ queries, onChoose }: QueryHistoryProps) {
  const [isOpen, setIsOpen] = useState(false)

  function handleChoose(sql: string) {
    setIsOpen(false)
    onChoose(sql)
  }

  return (
    <div
      className="query-history"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setIsOpen(false)
        }
      }}
    >
      <button
        type="button"
        className="pixel-button"
        aria-expanded={isOpen}
        disabled={queries.length === 0}
        onClick={() => setIsOpen(!isOpen)}
      >
        Histórico
      </button>
      {isOpen && queries.length > 0 ? (
        <ul className="query-history__list" aria-label="Consultas anteriores">
          {queries.map((sql) => (
            <li key={sql}>
              <button
                type="button"
                className="query-history__entry"
                onClick={() => handleChoose(sql)}
              >
                {sql}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export default QueryHistory
