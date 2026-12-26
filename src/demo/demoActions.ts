import { sceneEvents, type SceneEventMap } from '../game/scene/sceneEvents'
import { getSampleTables } from '../game/scene/sampleTables'

type Query = SceneEventMap['queryExecuted']

const NO_RESULT = { rows: [], stockChanges: [] }

/** O mesmo aviso que o jogo manda para a cena, com um resultado de exemplo. */
const DEMO_QUERIES: Record<string, Query> = {
  SELECT: {
    ...NO_RESULT,
    command: 'select',
    sql: 'SELECT * FROM geladeira',
    rows: [['Frango'], ['Cenoura'], ['Ovo caipira'], ['Alho'], ['Brócolis']],
  },
  WHERE: {
    ...NO_RESULT,
    command: 'select',
    sql: "SELECT quantidade FROM geladeira WHERE ingrediente = 'Tomate'",
    rows: [[12]],
  },
  COUNT: {
    ...NO_RESULT,
    command: 'select',
    sql: 'SELECT COUNT(*) FROM clientes',
    rows: [[12]],
  },
  'GROUP BY': {
    ...NO_RESULT,
    command: 'select',
    sql: 'SELECT status, COUNT(*) FROM clientes GROUP BY status',
    rows: [
      ['esperando', 5],
      ['comendo', 4],
      ['irritado', 3],
    ],
  },
  JOIN: {
    ...NO_RESULT,
    command: 'join',
    sql: 'SELECT * FROM pedidos INNER JOIN receitas ON prato_pedido = nome_prato',
    rows: [['Salada caprese', 'Tomate']],
  },
  INSERT: {
    ...NO_RESULT,
    command: 'insert',
    sql: "INSERT INTO geladeira (ingrediente, quantidade) VALUES ('Brócolis', 20)",
    stockChanges: [{ ingredient: 'Brócolis', before: null, after: 20 }],
  },
  'UPDATE (soma)': {
    ...NO_RESULT,
    command: 'update',
    sql: "UPDATE geladeira SET quantidade = quantidade + 50 WHERE ingrediente = 'Batata'",
    stockChanges: [{ ingredient: 'Batata', before: 30, after: 80 }],
  },
  'UPDATE (tira)': {
    ...NO_RESULT,
    command: 'update',
    sql: "UPDATE geladeira SET quantidade = quantidade - 6 WHERE ingrediente = 'Ovo caipira'",
    stockChanges: [{ ingredient: 'Ovo caipira', before: 24, after: 18 }],
  },
  DELETE: {
    ...NO_RESULT,
    command: 'delete',
    sql: "DELETE FROM geladeira WHERE validade < '2026-10-25'",
    stockChanges: ['Alface', 'Peixe branco', 'Carne moída', 'Salsinha'].map((ingredient) => ({
      ingredient,
      before: 5,
      after: null,
    })),
  },
}

function deliverToFirstTable(day: number) {
  const [firstTable, ...others] = getSampleTables(day)
  const isServed = firstTable !== undefined
  sceneEvents.emit('missionCompleted', {
    servedCustomerIds: isServed ? [firstTable.customerId] : [],
  })
  if (isServed) {
    sceneEvents.emit('tablesChanged', {
      tables: [{ ...firstTable, mood: 'eating', rating: 5 }, ...others],
    })
  }
}

export const DEMO_ACTIONS: { label: string; play: (day: number) => void }[] = [
  ...Object.entries(DEMO_QUERIES).map(([label, query]) => ({
    label,
    play: () => sceneEvents.emit('queryExecuted', query),
  })),
  { label: 'Erro', play: () => sceneEvents.emit('queryFailed', null) },
  { label: 'Acerto e entrega', play: deliverToFirstTable },
]
