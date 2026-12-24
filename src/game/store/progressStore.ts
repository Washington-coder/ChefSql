import { create } from 'zustand'
import type { DayId } from '../levels/dayContent'
import {
  loadProgress,
  saveProgress,
  type DayRecord,
  type Progress,
} from '../storage/progressStorage'

interface ProgressState {
  progress: Progress
  recordDay: (dayId: DayId, record: DayRecord) => void
}

export const useProgressStore = create<ProgressState>()((set, get) => ({
  progress: loadProgress(),

  /** Jogar de novo nunca piora o que já foi conquistado: fica a tentativa com mais pontos. */
  recordDay(dayId, record) {
    const previous = get().progress[dayId]
    if (previous !== undefined && previous.score >= record.score) {
      return
    }
    const progress = { ...get().progress, [dayId]: record }
    saveProgress(progress)
    set({ progress })
  },
}))

export function isDayUnlocked(progress: Progress, dayId: DayId): boolean {
  return dayId === 1 || progress[(dayId - 1) as DayId] !== undefined
}
