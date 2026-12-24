import { Fragment } from 'react'
import './TableMap.css'

type Cardinality = '1' | 'N'

interface TableLink {
  from: { cardinality: Cardinality; column: string }
  to: { cardinality: Cardinality; column: string }
}

const TABLES = ['clientes', 'pedidos', 'receitas', 'geladeira']

/** Ligação de cada tabela com a seguinte. */
const LINKS: TableLink[] = [
  { from: { cardinality: '1', column: 'id' }, to: { cardinality: 'N', column: 'mesa_id' } },
  {
    from: { cardinality: 'N', column: 'prato_pedido' },
    to: { cardinality: 'N', column: 'nome_prato' },
  },
  {
    from: { cardinality: 'N', column: 'ingrediente_necessario' },
    to: { cardinality: '1', column: 'ingrediente' },
  },
]

interface TableMapProps {
  onOpenTable: (table: string) => void
}

function TableMap({ onOpenTable }: TableMapProps) {
  return (
    <div className="table-map">
      {TABLES.map((table, index) => {
        const link = LINKS.at(index)
        const nextTable = TABLES.at(index + 1)
        return (
          <Fragment key={table}>
            <button
              type="button"
              className={`table-map__table table-map__table--${table}`}
              aria-label={`Abrir tabela ${table}`}
              onClick={() => onOpenTable(table)}
            >
              {table}
            </button>
            {link !== undefined && nextTable !== undefined ? (
              <div className="table-map__link">
                <div className="table-map__line">
                  <span className={`table-map__end table-map__table--${table}`}>
                    {link.from.cardinality}
                  </span>
                  <span className={`table-map__end table-map__table--${nextTable}`}>
                    {link.to.cardinality}
                  </span>
                </div>
                <p className="table-map__columns">
                  <span className={`table-map__column--${table}`}>{link.from.column}</span>
                  <span className={`table-map__column--${nextTable}`}>{link.to.column}</span>
                </p>
              </div>
            ) : null}
          </Fragment>
        )
      })}
    </div>
  )
}

export default TableMap
