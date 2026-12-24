/** Valores de balanceamento do jogo. Mude aqui para deixar uma fase mais fácil ou mais difícil. */

export const PATIENCE_TICK_MS = 1000
/** Tempo que um cliente espera, do começo do dia, até ficar irritado. */
export const PATIENCE_DURATION_MS = 5 * 60 * 1000
/** Acima desta fração da paciência o cliente ainda está calmo. */
export const CALM_PATIENCE = 0.5

/** Nota do cliente conforme a espera, em múltiplos de PATIENCE_DURATION_MS. Depois do último, nota 0. */
export const RATING_STEPS = [
  { maxWait: 0.3, rating: 5 },
  { maxWait: 0.6, rating: 4 },
  { maxWait: 0.9, rating: 3 },
  { maxWait: 1.2, rating: 2 },
  { maxWait: 1.6, rating: 1 },
]
export const MAX_RATING = 5

export const MISSION_BASE_POINTS = 100
export const MAX_SPEED_BONUS = 50
/** Bônus por acertar na 1ª, 2ª e 3ª tentativa. */
export const EFFICIENCY_BONUSES = [50, 30, 10]
export const HINT_PENALTY = 15
export const ANGRY_CUSTOMER_PENALTY = 20

export const MAX_STARS = 3
/** Fração da pontuação máxima do dia para ganhar 3 e 2 estrelas. Terminar o dia já vale 1. */
export const THREE_STARS_RATIO = 0.75
export const TWO_STARS_RATIO = 0.55

export const MAX_HISTORY_ENTRIES = 20
export const MAX_TABLE_ROWS = 50
