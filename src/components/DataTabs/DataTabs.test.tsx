import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { TableOverview } from '../../game/engine/sqlDatabase'
import DataTabs from './DataTabs'

const tables: TableOverview[] = [
  {
    name: 'clientes',
    columns: ['id', 'status'],
    rowCount: 2,
    sampleRows: [
      [1, 'esperando'],
      [2, 'irritado'],
    ],
  },
  { name: 'geladeira', columns: ['id'], rowCount: 1, sampleRows: [[10]] },
  { name: 'pedidos', columns: ['id'], rowCount: 1, sampleRows: [[20]] },
]

const renderTabs = () => render(<DataTabs tables={tables} result="Resultado aqui" resultKey="0" />)
const getOpenTables = () =>
  screen.queryAllByRole('region', { name: /^Tabela/ }).map((region) => region.ariaLabel)

describe('DataTabs', () => {
  it('starts on the map, with the cardinality of each link', () => {
    renderTabs()

    expect(screen.getByRole('button', { name: 'mapa' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByText(/^[1N]$/).map(({ textContent }) => textContent)).toEqual([
      '1',
      'N',
      'N',
      'N',
      'N',
      '1',
    ])
  })

  it('opens a table from the map', async () => {
    const user = userEvent.setup()
    renderTabs()

    await user.click(screen.getByRole('button', { name: 'Abrir tabela pedidos' }))

    expect(getOpenTables()).toEqual(['Tabela pedidos'])
  })

  it('keeps up to two tables side by side and closes one with a second click', async () => {
    const user = userEvent.setup()
    renderTabs()
    const clickTab = (name: string) => user.click(screen.getByRole('button', { name }))

    await clickTab('clientes')
    await clickTab('geladeira')
    expect(getOpenTables()).toEqual(['Tabela clientes', 'Tabela geladeira'])

    await clickTab('pedidos')
    expect(getOpenTables()).toEqual(['Tabela geladeira', 'Tabela pedidos'])

    await clickTab('pedidos')
    await clickTab('geladeira')
    expect(getOpenTables()).toEqual([])
    expect(screen.getByRole('button', { name: 'mapa' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('marks the row of an angry customer', async () => {
    const user = userEvent.setup()
    renderTabs()

    await user.click(screen.getByRole('button', { name: 'clientes' }))

    const [, calmRow, angryRow] = screen.getAllByRole('row')
    expect(calmRow).not.toHaveAttribute('data-tone')
    expect(angryRow).toHaveAttribute('data-tone', 'angry')
  })

  it('shows the result when a new one arrives', () => {
    const { rerender } = renderTabs()

    rerender(<DataTabs tables={tables} result="Novo resultado" resultKey="1" />)

    expect(screen.getByRole('region', { name: 'Resultado' })).toHaveTextContent('Novo resultado')
  })

  it('shows the changed table, with its new row marked, after a mutation', () => {
    const { rerender } = renderTabs()

    rerender(
      <DataTabs
        tables={tables}
        result=""
        resultKey="1"
        highlightedRows={{ table: 'geladeira', rowIndexes: [0] }}
      />,
    )

    const table = within(screen.getByRole('region', { name: 'Tabela geladeira' }))
    expect(table.getAllByRole('row')[1]).toHaveAttribute('data-tone', 'changed')
  })
})
