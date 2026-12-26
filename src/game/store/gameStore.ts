import { create } from 'zustand'
import { MAX_HISTORY_ENTRIES, MAX_TABLE_ROWS } from '../config'
import { detectCommand } from '../engine/commandDetector'
import { evaluateQuery, type EvaluationResult } from '../engine/evaluator'
import { createGameDatabase, type GameDatabase, type TableOverview } from '../engine/sqlDatabase'
import { DAY_CONTENT, type DayId } from '../levels/dayContent'
import { advancePatience, getAveragePatience, type Customer } from '../patience/patience'
import { fillSeats, serveNextCustomers } from '../patience/service'
import { sceneEvents } from '../scene/sceneEvents'
import {
  calculateAverageRating,
  calculateDayScore,
  calculateMissionScore,
  calculateStars,
} from '../scoring/scoring'
import { loadCustomers, saveCustomerStatus } from './customerQueries'
import { useProgressStore } from './progressStore'
import { findStockChanges, findTableChange, type TableChange } from './tableChanges'

export type GamePhase =
  'loading' | 'loadError' | 'playing' | 'paused' | 'missionCompleted' | 'dayCompleted'

export interface MissionSummary {
  objective: string
  mistakes: number
  hintsUsed: number
  score: number
}

export interface DayResult {
  dayId: DayId
  score: number
  stars: number
  averageRating: number | null
  ratings: { table: number; rating: number }[]
  angryCustomerCount: number
  missions: MissionSummary[]
}

interface DayState {
  dayId: DayId
  phase: GamePhase
  tables: TableOverview[]
  customers: Customer[]
  seatedIds: number[]
  missionIndex: number
  mistakes: number
  hintsUsed: number
  completedMissions: MissionSummary[]
  history: string[]
  evaluation: EvaluationResult | null
  tableChange: TableChange | null
  /** Muda a cada envio, para a tela saber que chegou um resultado novo mesmo que seja igual. */
  submissionCount: number
}

interface GameActions {
  startDay: (dayId: DayId) => Promise<void>
  leaveDay: () => void
  submitQuery: (sql: string) => void
  revealHint: () => void
  nextMission: () => void
  waitCustomers: (elapsedMs: number) => void
  pauseGame: () => void
  resumeGame: () => void
}

export type GameState = DayState & GameActions

function createDayState(dayId: DayId): DayState {
  return {
    dayId,
    phase: 'loading',
    tables: [],
    customers: [],
    seatedIds: [],
    missionIndex: 0,
    mistakes: 0,
    hintsUsed: 0,
    completedMissions: [],
    history: [],
    evaluation: null,
    tableChange: null,
    submissionCount: 0,
  }
}

function readTables(database: GameDatabase): TableOverview[] {
  return database.getTableOverviews(MAX_TABLE_ROWS)
}

// Fica fora do estado porque é um recurso a fechar, não um dado para a tela desenhar.
let openDatabase: GameDatabase | null = null
let lastVisitId = 0

function closeDatabase() {
  openDatabase?.close()
  openDatabase = null
}

export const useGameStore = create<GameState>()((set, get) => ({
  ...createDayState(1),

  async startDay(dayId) {
    const visitId = ++lastVisitId
    closeDatabase()
    set(createDayState(dayId))

    try {
      const database = await createGameDatabase(DAY_CONTENT[dayId].seedSql)
      if (visitId !== lastVisitId) {
        // O jogador saiu ou trocou de dia enquanto o banco carregava.
        database.close()
        return
      }
      openDatabase = database
      const customers = loadCustomers(database)
      set({
        phase: 'playing',
        tables: readTables(database),
        customers,
        seatedIds: fillSeats([], customers, DAY_CONTENT[dayId].seatCount),
      })
    } catch {
      if (visitId === lastVisitId) {
        set({ phase: 'loadError' })
      }
    }
  },

  leaveDay() {
    lastVisitId += 1
    closeDatabase()
    // Senão a próxima visita começaria vendo o fim do dia anterior.
    set(createDayState(get().dayId))
  },

  submitQuery(sql) {
    const state = get()
    if (state.phase !== 'playing' || openDatabase === null || sql.trim().length === 0) {
      return
    }
    const mission = DAY_CONTENT[state.dayId].missions[state.missionIndex]
    const evaluation = evaluateQuery(openDatabase, sql, mission.goal)
    const command = detectCommand(sql)

    set({
      evaluation,
      tableChange: null,
      submissionCount: state.submissionCount + 1,
      history: [sql, ...state.history.filter((entry) => entry !== sql)].slice(
        0,
        MAX_HISTORY_ENTRIES,
      ),
    })
    if (evaluation.outcome.status === 'success' && command !== null) {
      sceneEvents.emit('queryExecuted', {
        command,
        sql,
        rows: evaluation.outcome.result.rows,
        stockChanges: findStockChanges(state.tables, readTables(openDatabase)),
      })
    }

    if (evaluation.isCorrect) {
      completeMission(openDatabase)
      return
    }
    // Em uma missão que muda o banco, um SELECT é só uma espiada nos dados: não conta como erro.
    const isPeeking = mission.goal.type === 'mutation' && evaluation.reason === 'wrong_command'
    if (!isPeeking) {
      set({ mistakes: state.mistakes + 1 })
      sceneEvents.emit('queryFailed', null)
    }

    function completeMission(database: GameDatabase) {
      const { missions } = DAY_CONTENT[state.dayId]
      const tableChange = findTableChange(state.tables, readTables(database))
      const { customers, servedIds } = serveNextCustomers(
        state.customers,
        missions.length - state.missionIndex,
      )
      saveCustomerStatus(database, servedIds, 'eating')

      set({
        phase: 'missionCompleted',
        customers,
        tables: readTables(database),
        tableChange,
        completedMissions: [
          ...state.completedMissions,
          {
            objective: mission.objective,
            mistakes: state.mistakes,
            hintsUsed: state.hintsUsed,
            score: calculateMissionScore({
              attempts: state.mistakes + 1,
              hintsUsed: state.hintsUsed,
              patienceLeft: getAveragePatience(state.customers),
            }),
          },
        ],
      })
      sceneEvents.emit('missionCompleted', { servedCustomerIds: servedIds })
    }
  },

  revealHint() {
    const { phase, dayId, missionIndex, hintsUsed } = get()
    const { hints } = DAY_CONTENT[dayId].missions[missionIndex]
    if (phase === 'playing' && hintsUsed < hints.length) {
      set({ hintsUsed: hintsUsed + 1 })
    }
  },

  nextMission() {
    const state = get()
    if (state.phase !== 'missionCompleted') {
      return
    }
    const { missions, seatCount } = DAY_CONTENT[state.dayId]
    if (state.missionIndex === missions.length - 1) {
      const { stars, score, averageRating } = getDayResult(state)
      useProgressStore.getState().recordDay(state.dayId, { stars, score, averageRating })
      set({ phase: 'dayCompleted' })
      return
    }
    set({
      phase: 'playing',
      missionIndex: state.missionIndex + 1,
      mistakes: 0,
      hintsUsed: 0,
      evaluation: null,
      tableChange: null,
      seatedIds: fillSeats(state.seatedIds, state.customers, seatCount),
    })
  },

  waitCustomers(elapsedMs) {
    const state = get()
    if (state.phase !== 'playing' || openDatabase === null) {
      return
    }
    const customers = advancePatience(state.customers, elapsedMs)
    const newlyAngryIds = customers
      .filter(({ status }, index) => status !== state.customers[index].status)
      .map(({ id }) => id)

    if (newlyAngryIds.length === 0) {
      set({ customers })
      return
    }
    saveCustomerStatus(openDatabase, newlyAngryIds, 'angry')
    set({ customers, tables: readTables(openDatabase) })
  },

  pauseGame() {
    if (get().phase === 'playing') {
      set({ phase: 'paused' })
    }
  },

  resumeGame() {
    if (get().phase === 'paused') {
      set({ phase: 'playing' })
    }
  },
}))

function countAngryCustomers(customers: Customer[]): number {
  return customers.filter(({ hasLostPatience }) => hasLostPatience).length
}

export function getDayScore({ completedMissions, customers }: DayState): number {
  return calculateDayScore(
    completedMissions.map(({ score }) => score),
    countAngryCustomers(customers),
  )
}

export function getDayResult(state: DayState): DayResult {
  const ratings = state.customers.flatMap(({ table, rating }) =>
    rating === null ? [] : [{ table, rating }],
  )
  const score = getDayScore(state)
  return {
    dayId: state.dayId,
    score,
    stars: calculateStars(score, DAY_CONTENT[state.dayId].missions.length),
    averageRating: calculateAverageRating(ratings.map(({ rating }) => rating)),
    ratings,
    angryCustomerCount: countAngryCustomers(state.customers),
    missions: state.completedMissions,
  }
}
