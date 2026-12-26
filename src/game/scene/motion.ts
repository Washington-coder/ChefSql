export function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value))
}

export function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount
}

function parseHex(color: string): number[] {
  return [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
}

/** Mistura duas cores no formato #rrggbb. */
export function mixColor(from: string, to: string, amount: number): string {
  if (amount <= 0 || amount >= 1) {
    return amount <= 0 ? from : to
  }
  const target = parseHex(to)
  const channels = parseHex(from).map((channel, index) =>
    Math.round(mix(channel, target[index], amount))
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${channels.join('')}`
}

const EASINGS = {
  linear: (t: number) => t,
  /** Começa e termina devagar. */
  smooth: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  out: (t: number) => 1 - (1 - t) ** 3,
  in: (t: number) => t ** 3,
  /** Passa um pouco do ponto e volta. */
  back: (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
  /** Balança como uma mola até parar. */
  spring: (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(11 * t)),
}

export type Easing = keyof typeof EASINGS

type NumericKeys<T> = { [K in keyof T]-?: T[K] extends number ? K : never }[keyof T]
type NumericProps<T> = Partial<Record<NumericKeys<T>, number>>

interface Tween {
  target: object
  /** Lidos no primeiro quadro depois da espera, para continuar de onde o alvo estiver. */
  from: Record<string, number> | null
  to: Record<string, number>
  duration: number
  elapsed: number
  easing: Easing
  finish: () => void
}

/**
 * Move números ao longo do tempo. Cada movimento é uma promessa, para as coreografias serem lidas
 * de cima para baixo. Um movimento interrompido nunca termina: quem esperava por ele para ali.
 */
export class Timeline {
  private tweens: Tween[] = []

  /** Tempos em segundos. Um movimento novo toma o lugar do antigo nas mesmas propriedades. */
  animate<T extends object>(
    target: T,
    to: NumericProps<T>,
    duration: number,
    easing: Easing = 'smooth',
    delay = 0,
  ): Promise<void> {
    const names = Object.keys(to)
    this.tweens = this.tweens.filter(
      (tween) => tween.target !== target || !names.some((name) => name in tween.to),
    )
    return new Promise((resolve) => {
      this.tweens.push({
        target,
        from: null,
        to: to as Record<string, number>,
        duration,
        elapsed: -delay,
        easing,
        finish: resolve,
      })
    })
  }

  wait(seconds: number): Promise<void> {
    return this.animate({}, {}, seconds)
  }

  /** Interrompe os movimentos de um alvo. */
  stop(target: object): void {
    this.tweens = this.tweens.filter((tween) => tween.target !== target)
  }

  advance(seconds: number): void {
    for (const tween of [...this.tweens]) {
      tween.elapsed += seconds
      if (tween.elapsed >= 0 && this.tweens.includes(tween)) {
        this.applyTween(tween)
      }
    }
  }

  private applyTween(tween: Tween): void {
    const values = tween.target as Record<string, number>
    const names = Object.keys(tween.to)
    tween.from ??= Object.fromEntries(names.map((name) => [name, values[name]]))
    const progress = tween.duration <= 0 ? 1 : clamp(tween.elapsed / tween.duration)
    for (const name of names) {
      values[name] = mix(tween.from[name], tween.to[name], EASINGS[tween.easing](progress))
    }
    if (progress === 1) {
      this.tweens = this.tweens.filter((other) => other !== tween)
      tween.finish()
    }
  }
}

/** O relógio da cena. Com movimento reduzido, nada oscila nem pisca. */
export interface SceneClock {
  time: number
  isStill: boolean
}

/** Oscilação contínua: respiração, luzes balançando, vapor. */
export function wave(clock: SceneClock, speed: number, size: number, phase = 0): number {
  return clock.isStill ? 0 : Math.sin(clock.time * speed + phase) * size
}

const BLINK_INTERVAL = 3.7
const BLINK_DURATION = 0.16

/** Abertura dos olhos, de 0 a 1. A semente evita que todos pisquem juntos. */
export function getEyeOpening(clock: SceneClock, seed: number): number {
  const elapsed = (clock.time + seed * 1.7) % BLINK_INTERVAL
  return clock.isStill || elapsed > BLINK_DURATION
    ? 1
    : Math.abs(elapsed / (BLINK_DURATION / 2) - 1)
}
