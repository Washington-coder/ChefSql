import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { TableOverview } from '../../game/engine/sqlDatabase'
import DataTable from '../DataTable/DataTable'
import { isAngryRow } from '../DataTable/isAngryRow'
import TableMap from '../TableMap/TableMap'
import './DataTabs.css'

const MAX_OPEN_TABLES = 2

interface HighlightedRows {
  table: string
  rowIndexes: number[]
}

interface DataTabsProps {
  tables: TableOverview[]
  /** Conteúdo da aba "resultado". */
  result: ReactNode
  /** Quando muda, o painel mostra o resultado novo (ou a tabela que o comando alterou). */
  resultKey: string
  highlightedRows?: HighlightedRows | null
}

type View = 'map' | 'tables' | 'result'

function DataTabs({ tables, result, resultKey, highlightedRows = null }: DataTabsProps) {
  const [view, setView] = useState<View>('map')
  const [openNames, setOpenNames] = useState<string[]>([])
  const contentRef = useRef<HTMLDivElement>(null)
  const [shownResultKey, setShownResultKey] = useState(resultKey)

  if (resultKey !== shownResultKey) {
    setShownResultKey(resultKey)
    if (highlightedRows === null) {
      setView('result')
    } else {
      setView('tables')
      setOpenNames([highlightedRows.table])
    }
  }

  useEffect(() => {
    // A linha nova costuma ser a última. O jsdom, dos testes, não tem scrollIntoView.
    contentRef.current
      ?.querySelector('[data-tone="changed"]')
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [highlightedRows])

  function openTable(name: string) {
    setView('tables')
    setOpenNames(
      [...openNames.filter((openName) => openName !== name), name].slice(-MAX_OPEN_TABLES),
    )
  }

  function toggleTable(name: string) {
    if (view !== 'tables' || !openNames.includes(name)) {
      openTable(name)
      return
    }
    const remainingNames = openNames.filter((openName) => openName !== name)
    setOpenNames(remainingNames)
    if (remainingNames.length === 0) {
      setView('map')
    }
  }

  function renderTab(label: string, isOpen: boolean, onClick: () => void) {
    return (
      <button
        key={label}
        type="button"
        className="data-tabs__tab"
        aria-pressed={isOpen}
        onClick={onClick}
      >
        {label}
      </button>
    )
  }

  const openTables = tables.filter(({ name }) => openNames.includes(name))

  return (
    <section className="pixel-panel data-tabs" aria-label="Dados da cozinha">
      <div className="data-tabs__bar" role="group" aria-label="Abas dos dados">
        {renderTab('mapa', view === 'map', () => setView('map'))}
        {tables.map(({ name }) =>
          renderTab(name, view === 'tables' && openNames.includes(name), () => toggleTable(name)),
        )}
        {renderTab('resultado', view === 'result', () => setView('result'))}
      </div>
      <div ref={contentRef} className="data-tabs__content">
        {view === 'map' ? <TableMap onOpenTable={openTable} /> : null}
        {view === 'result' ? (
          <div key={resultKey} className="data-tabs__pane" role="region" aria-label="Resultado">
            {result}
          </div>
        ) : null}
        {view === 'tables'
          ? openTables.map(({ name, columns, sampleRows, rowCount }) => (
              <div
                key={name}
                className="data-tabs__pane"
                role="region"
                aria-label={`Tabela ${name}`}
              >
                <p className="data-tabs__pane-title">
                  {name} · {rowCount} linha{rowCount === 1 ? '' : 's'}
                </p>
                <DataTable
                  columns={columns}
                  rows={sampleRows}
                  getRowTone={(row, rowIndex) => {
                    if (
                      highlightedRows?.table === name &&
                      highlightedRows.rowIndexes.includes(rowIndex)
                    ) {
                      return 'changed'
                    }
                    return isAngryRow(columns, row) ? 'angry' : undefined
                  }}
                />
              </div>
            ))
          : null}
      </div>
    </section>
  )
}

export default DataTabs
