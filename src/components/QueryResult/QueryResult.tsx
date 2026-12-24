import type { SqlOutcome } from '../../game/engine/sqlDatabase'
import DataTable from '../DataTable/DataTable'
import { isAngryRow } from '../DataTable/isAngryRow'
import './QueryResult.css'

interface QueryResultProps {
  outcome: SqlOutcome | null
  /** Por que a resposta não serve para a missão, quando o SQL funcionou mas não é o pedido. */
  mismatchMessage?: string
  emptyMessage: string
}

function describeAffectedRows(count: number): string {
  if (count === 0) {
    return 'Comando executado: nenhuma linha afetada.'
  }
  return count === 1
    ? 'Comando executado: 1 linha afetada.'
    : `Comando executado: ${count} linhas afetadas.`
}

function QueryResult({ outcome, mismatchMessage, emptyMessage }: QueryResultProps) {
  if (outcome === null) {
    return <p className="query-result__hint">{emptyMessage}</p>
  }

  if (outcome.status === 'error') {
    return (
      <div className="query-result__error" role="alert">
        <p className="query-result__error-title">Algo deu errado</p>
        <p className="query-result__error-message">{outcome.message}</p>
        {outcome.detail ? (
          <p className="query-result__error-detail">Detalhe: {outcome.detail}</p>
        ) : null}
      </div>
    )
  }

  const { columns, rows, rowCount, truncated } = outcome.result
  return (
    <>
      {mismatchMessage !== undefined ? (
        <div className="query-result__error" role="alert">
          <p className="query-result__error-title">Ainda não é isso</p>
          <p className="query-result__error-message">{mismatchMessage}</p>
        </div>
      ) : null}
      {columns.length === 0 ? (
        <p className="query-result__hint">{describeAffectedRows(rowCount)}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          totalRowCount={rowCount}
          truncated={truncated}
          getRowTone={(row) => (isAngryRow(columns, row) ? 'angry' : undefined)}
        />
      )}
    </>
  )
}

export default QueryResult
