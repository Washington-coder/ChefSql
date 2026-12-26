/** Um desenho em texto: cada letra é um pixel, cada linha é uma fileira e "." é transparente. */
export type PixelArt = string[]

export interface PixelRun {
  x: number
  y: number
  width: number
  height: number
  letter: string
}

const TRANSPARENT = '.'
const cache = new WeakMap<PixelArt, PixelRun[]>()

/** Junta pixels vizinhos iguais em retângulos: desenha mais rápido e não deixa emendas. */
export function toPixelRuns(art: PixelArt): PixelRun[] {
  const cached = cache.get(art)
  if (cached !== undefined) {
    return cached
  }

  const runs: PixelRun[] = []
  art.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const letter = row[x]
      let end = x + 1
      while (row[end] === letter) {
        end += 1
      }
      if (letter !== TRANSPARENT) {
        addRun(runs, { x, y, width: end - x, height: 1, letter })
      }
      x = end
    }
  })
  cache.set(art, runs)
  return runs
}

function addRun(runs: PixelRun[], next: PixelRun): void {
  const above = runs.find(
    ({ x, y, width, height, letter }) =>
      x === next.x && width === next.width && letter === next.letter && y + height === next.y,
  )
  if (above === undefined) {
    runs.push(next)
  } else {
    above.height += 1
  }
}
