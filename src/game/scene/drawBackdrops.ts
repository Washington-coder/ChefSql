import { CREAM, INK, ORANGE, type DayPalette } from '../art/colors'
import { FOOD_ART } from '../art/foods'
import { drawCrate } from './drawObjects'
import { mixColor, wave, type SceneClock } from './motion'
import type { PixelPainter } from './PixelPainter'
import { FLOOR_Y } from './sceneLayout'
import type { SceneState, StockSlot } from './sceneState'

/** De onde o cenário sobe quando o dia começa. */
const ENTRANCE_DISTANCE = 90
const WINDOW_START_X = 124
const WINDOW_SPACING = 70

/** O fundo do salão, em tons da cor do dia. `right` é a borda direita visível da cena. */
export function drawBackdrop(
  p: PixelPainter,
  state: SceneState,
  palette: DayPalette,
  right: number,
): void {
  const rise = (1 - state.entrance) * ENTRANCE_DISTANCE
  if (state.day === 1) {
    drawStreet(p, state.clock, palette, rise, right)
  } else if (state.day === 2) {
    drawDiningRoom(p, state.clock, palette, rise, right)
  } else if (state.day === 3) {
    drawStockRoom(p, state, palette, rise, right)
  } else {
    drawBanquetHall(p, state.clock, palette, rise, right)
  }
}

function listWindows(right: number): number[] {
  const count = Math.max(3, Math.ceil((right - WINDOW_START_X) / WINDOW_SPACING))
  return Array.from({ length: count }, (_, index) => WINDOW_START_X + index * WINDOW_SPACING)
}

// --- Dia 1: a rua, com sol e cidade

const BUILDINGS = [
  { width: 20, height: 40 },
  { width: 22, height: 28 },
  { width: 26, height: 48 },
  { width: 20, height: 34 },
  { width: 26, height: 24 },
  { width: 22, height: 44 },
  { width: 26, height: 54 },
]
const CLOUD_LOOP = 260

function drawStreet(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  p.disc(222, 40 + rise * 1.1, 26, palette.glow)

  let x = 118
  for (let index = 0; x < right; index += 1) {
    const { width, height } = BUILDINGS[index % BUILDINGS.length]
    const top = FLOOR_Y - height + rise * (1 + (index % 3) * 0.2)
    p.rect(x, top, width, Math.max(0, FLOOR_Y - top), palette.far)
    if (rise < 1) {
      p.rect(x + 4, top + 6 + (index % 2) * 6, 2, 3, palette.glow)
      p.rect(x + 10, top + 12 - (index % 2) * 6, 2, 3, palette.glow)
    }
    x += width
  }

  const drift = clock.isStill ? 0 : clock.time * 3
  for (let index = 0; index < 3; index += 1) {
    drawCloud(p, 118 + ((drift + index * 90) % CLOUD_LOOP), 10 + index * 5, '#ffe9bd')
  }
  drawStringLights(p, clock, palette, rise, right)
}

function drawCloud(p: PixelPainter, x: number, y: number, color: string) {
  p.rect(x, y + 2, 18, 3, color)
  p.rect(x + 4, y, 9, 2, color)
}

function drawStringLights(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  const sway = wave(clock, 1.3, 0.8)
  const count = Math.ceil((right - 116) / 3)
  for (let index = 0; index < count; index += 1) {
    const x = 116 + index * 3
    const sag = Math.abs(Math.sin((index / 24) * Math.PI)) * (7 + sway)
    const y = Math.round(4 + sag - rise * 0.3)
    p.rect(x, y, 3, 1, palette.lamp)
    if (index % 6 === 3) {
      const heat = 0.5 + wave(clock, 2.5, 0.4, index)
      p.rect(x, y + 1, 3, 3, mixColor(CREAM, '#ff8f5a', heat))
    }
  }
}

// --- Dia 2: o salão, com janelas e morros

const HILL_HEIGHTS = [6, 10, 12, 11, 8, 5]

function drawDiningRoom(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  p.group(0, -rise, 1, 1, () => {
    for (const x of listWindows(right)) {
      p.rect(x, 12, 60, 40, palette.glow)
      p.rect(x + 2, 10, 56, 2, palette.glow)
      const drift = (clock.isStill ? 10 : clock.time * 2.2) + x
      drawCloud(p, x + 6 + (drift % 36), 18, '#ffd9c2')
      HILL_HEIGHTS.forEach((height, index) =>
        p.rect(x + index * 10, 52 - height, 10, height, palette.far),
      )
      p.rect(x - 2, 52, 64, 2, palette.far)
    }
  })
  drawLamps(p, clock, palette, { rise, right, length: 10 })
}

function drawLamps(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  { rise, right, length }: { rise: number; right: number; length: number },
) {
  // Uma luminária entre cada par de janelas.
  for (const x of listWindows(right).map((windowX) => windowX + 65)) {
    const sway = wave(clock, 1.1, 0.7, x)
    const y = length - rise * 0.35
    p.rect(x + sway * 0.4, 0, 1, Math.max(0, y), palette.lamp)
    p.rect(x - 3 + sway, y, 7, 2, palette.lamp)
    p.rect(x - 5 + sway, y + 2, 11, 2, palette.lamp)
    p.rect(x - 2 + sway, y + 4, 5, 1, '#fff0b8')
  }
}

// --- Dia 3: o estoque e o caminhão

const SHELF_HEIGHTS = [42, 62, 82]
const TRUCK_X = 262

function drawStockRoom(
  p: PixelPainter,
  { clock, stock }: SceneState,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  p.group(0, rise, 1, 1, () => {
    p.rect(120, 14, 118, 78, palette.far)
    for (const y of SHELF_HEIGHTS) {
      p.rect(117, y, 124, 2, '#fff1d6')
    }
    stock.forEach((slot) => drawStockSlot(p, clock, slot))
  })
  drawTruck(p, clock, palette, rise, right)
}

function drawStockSlot(p: PixelPainter, clock: SceneClock, slot: StockSlot) {
  const { scale, squash } = slot
  if (scale <= 0.01) {
    return
  }
  p.group(slot.x, slot.y, scale * (1 + squash), scale * (1 - squash), () => {
    if (slot.container === 'crate') {
      drawCrate(p, 0, 0, slot.food, slot.fill)
    } else {
      p.standingArt(FOOD_ART[slot.food], 0, 0)
    }
  })
  if (slot.isSpoiled && !clock.isStill) {
    drawBadSmell(p, clock, slot)
  }
}

function drawBadSmell(p: PixelPainter, clock: SceneClock, { x, y }: StockSlot) {
  for (const [offset, phase] of [
    [-3, 0],
    [2, 3],
  ]) {
    const rise = (clock.time * 5 + x + phase) % 6
    p.rect(x + offset + wave(clock, 5, 1, x + phase), y - 10 - rise, 1, 1, '#d4e08a')
  }
}

function drawTruck(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  p.rect(252, 24, right - 252, FLOOR_Y - 24, palette.glow)
  p.rect(252, 20, right - 252, 4, palette.counter)
  // Entra pela direita, com o motor tremendo.
  p.group(TRUCK_X + rise, wave(clock, 9, 0.25), 1, 1, () => {
    p.rect(0, 40, 60, 42, CREAM)
    p.rect(0, 50, 60, 6, ORANGE)
    p.rect(8, 60, 30, 20, palette.counter)
    p.rect(60, 52, 34, 30, ORANGE)
    p.rect(72, 56, 16, 11, palette.glow)
    drawCrate(p, 17, 80, 'broccoli')
    p.rect(-2, 80, 96, 3, palette.counter)
    for (const x of [14, 50, 78]) {
      p.disc(x, 86, 6, INK)
      p.disc(x, 86, 2, CREAM)
    }
  })
}

// --- Dia 4: a noite do banquete

const STARS_PER_WINDOW = 5

function drawBanquetHall(
  p: PixelPainter,
  clock: SceneClock,
  palette: DayPalette,
  rise: number,
  right: number,
) {
  for (const x of listWindows(right).map((windowX) => windowX - 2)) {
    p.rect(x, 18, 58, 38, palette.glow)
    p.rect(x + 2, 14, 54, 4, palette.glow)
    p.rect(x + 6, 11, 46, 3, palette.glow)
    p.rect(x + 12, 9, 34, 2, palette.glow)
    p.rect(x - 2, 56, 62, 2, palette.far)
    for (let star = 0; star < STARS_PER_WINDOW; star += 1) {
      const starX = x + 7 + ((star * 23 + x) % 46)
      const starY = 16 + ((star * 13 + x) % 26)
      p.fade(0.5 + wave(clock, 1.7 + star * 0.3, 0.45, x + star * 2), () =>
        p.rect(starX, starY, 1, 1, '#ffe9b8'),
      )
    }
  }
  drawMoon(p, 27 + rise * 0.3, 1 - rise / ENTRANCE_DISTANCE)
  drawLamps(p, clock, palette, { rise, right, length: 8 })
}

function drawMoon(p: PixelPainter, y: number, brightness: number) {
  p.fade(brightness, () => {
    p.disc(221, y, 11, '#ffe7ac')
    p.rect(215, y - 3, 3, 3, '#f6d288')
    p.rect(223, y + 3, 4, 3, '#f6d288')
  })
}
