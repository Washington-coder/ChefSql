import type { SqlCommand } from '../engine/commandDetector'
import type { CellValue } from '../engine/sqlDatabase'
import type { CustomerMood } from '../patience/patience'

export interface SceneTable {
  customerId: number
  table: number
  people: number
  mood: CustomerMood
  patienceLeft: number
  dish: string | null
  isVip: boolean
  rating: number | null
}

/** Um ingrediente que entrou, mudou de quantidade ou saiu da geladeira. */
export interface StockChange {
  ingredient: string
  before: number | null
  after: number | null
}

/** Contrato entre o jogo e a cena. A cena só escuta e desenha; ela não decide regras. */
export interface SceneEventMap {
  /** O jogador rodou um comando válido, certo ou não. */
  queryExecuted: {
    command: SqlCommand
    sql: string
    /** O que a consulta trouxe. Vazio em INSERT, UPDATE e DELETE. */
    rows: CellValue[][]
    /** Só o que ficou no banco: uma alteração errada é desfeita e vem vazia. */
    stockChanges: StockChange[]
  }
  /** O comando deu erro ou não é o que a missão pediu. */
  queryFailed: null
  /** A missão foi cumprida e estas mesas vão receber a comida. */
  missionCompleted: { servedCustomerIds: number[] }
  /** Mudou quem está sentado, o humor ou a paciência de alguém. */
  tablesChanged: { tables: SceneTable[] }
}

type SceneEventName = keyof SceneEventMap
type Listener<Name extends SceneEventName> = (payload: SceneEventMap[Name]) => void
type ListenerSets = { [Name in SceneEventName]: Set<Listener<Name>> }

function createSceneEvents() {
  const listeners: ListenerSets = {
    queryExecuted: new Set(),
    queryFailed: new Set(),
    missionCompleted: new Set(),
    tablesChanged: new Set(),
  }

  return {
    /** Devolve a função que cancela a inscrição. */
    on<Name extends SceneEventName>(name: Name, listener: Listener<Name>): () => void {
      listeners[name].add(listener)
      return () => void listeners[name].delete(listener)
    },
    emit<Name extends SceneEventName>(name: Name, payload: SceneEventMap[Name]): void {
      listeners[name].forEach((listener) => listener(payload))
    },
  }
}

export const sceneEvents = createSceneEvents()
