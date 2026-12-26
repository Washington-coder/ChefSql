import { CREAM, type DayPalette } from '../art/colors'
import { wave } from './motion'
import { drawChef } from './drawPeople'
import type { PixelPainter } from './PixelPainter'
import {
  BIN_POSITION,
  COUNTER_BOTTOM_Y,
  COUNTER_RIGHT_X,
  COUNTER_TOP_Y,
  FLOOR_Y,
  FRIDGE_POSITION,
  KITCHEN_WALL_X,
  POT_POSITION,
} from './sceneLayout'
import { KIOSK_DAY, type SceneState } from './sceneState'

const STEAM_PUFFS = 4
const AWNING_STRIPE = 12

/** A cozinha inteira, do fundo para a frente. `left` é a borda esquerda visível da cena. */
export function drawKitchen(
  p: PixelPainter,
  state: SceneState,
  palette: DayPalette,
  left: number,
): void {
  p.rect(left, 0, KITCHEN_WALL_X + 4 - left, FLOOR_Y, palette.kitchen)
  p.rect(left, 46, KITCHEN_WALL_X - left, 28, palette.kitchenShade)
  p.rect(KITCHEN_WALL_X, 0, 4, FLOOR_Y, palette.counter)
  if (state.day === KIOSK_DAY) {
    p.group(0, -22 * (1 - state.entrance), 1, 1, () => drawAwning(p, state, left))
  }
  drawFridge(p, state.fridgeOpening, palette)
  drawStove(p, state, palette)
  drawChef(p, state.clock, state.chef)
  drawBin(p, state)
  drawCounter(p, palette, left)
}

function drawAwning(p: PixelPainter, { clock }: SceneState, left: number) {
  const firstStripe = Math.floor(left / AWNING_STRIPE)
  const lastStripe = Math.floor(KITCHEN_WALL_X / AWNING_STRIPE)
  for (let stripe = firstStripe; stripe <= lastStripe; stripe += 1) {
    const isLight = stripe % 2 !== 0
    const shade = isLight ? '#f2d9b8' : '#cf5539'
    const x = stripe * AWNING_STRIPE
    const sway = wave(clock, 1.6, 0.6, stripe * 0.5)
    p.rect(x, 0, AWNING_STRIPE, 13, isLight ? '#fff1d6' : '#ea6a48')
    p.rect(x, 13, AWNING_STRIPE, 3 + sway, shade)
    p.rect(x + 2, 16 + sway, 8, 2, shade)
  }
}

function drawFridge(p: PixelPainter, opening: number, palette: DayPalette) {
  p.group(FRIDGE_POSITION.x, FRIDGE_POSITION.y, 1, 1, () => {
    p.rect(0, 0, 22, 40, palette.furniture)
    p.rect(18, 0, 4, 40, palette.furnitureShade)
    p.rect(0, 14, 22, 1, palette.furnitureShade)
    p.rect(2, 7, 1, 4, CREAM)
    p.rect(2, 18, 1, 7, CREAM)
    if (opening <= 0.02) {
      return
    }
    p.rect(2, 16, 18, 24, '#fff3c9')
    p.rect(2, 26, 18, 1, '#ffd98c')
    p.rect(4, 22, 4, 4, '#ea5a43')
    p.rect(10, 21, 5, 5, '#7cc25e')
    p.rect(5, 31, 6, 4, '#ecca93')
    const doorWidth = 14 * opening
    p.rect(-doorWidth, 15, doorWidth, 25, palette.furnitureShade)
    p.rect(2 - doorWidth, 18, 1, 7, CREAM)
  })
}

function drawStove(p: PixelPainter, { clock, potSquash }: SceneState, palette: DayPalette) {
  p.rect(82, 60, 26, 12, palette.furniture)
  p.rect(104, 60, 4, 12, palette.furnitureShade)
  p.rect(80, 58, 30, 2, palette.counter)
  for (const x of [85, 91, 97]) {
    p.rect(x, 64, 3, 3, CREAM)
  }

  p.group(POT_POSITION.x, POT_POSITION.y, 1 + potSquash * 0.7, 1 - potSquash, () => {
    p.rect(-8, -10, 16, 10, palette.counter)
    p.rect(-10, -8, 20, 2, palette.counter)
    p.rect(-7, -9, 2, 7, palette.furnitureShade)
  })
  const lidLift = Math.max(0, wave(clock, 7, 0.9)) + Math.max(0, potSquash) * 8
  p.rect(87, 46.5 - lidLift, 16, 2, palette.furnitureShade)
  p.rect(94, 45 - lidLift, 2, 2, palette.furnitureShade)
  if (!clock.isStill) {
    drawSteam(p, clock.time)
  }
}

function drawSteam(p: PixelPainter, time: number) {
  p.fade(0.5, () => {
    for (let puff = 0; puff < STEAM_PUFFS; puff += 1) {
      const rise = (time * 0.42 + puff / STEAM_PUFFS) % 1
      const size = 5 * Math.sin(rise * Math.PI)
      const x = POT_POSITION.x + Math.sin(rise * 7 + puff) * 3
      p.rect(x - size / 2, 43 - rise * 22 - size / 2, size, size, CREAM)
    }
  })
}

/** A lixeira sobe por trás da bancada só quando é usada. */
function drawBin(p: PixelPainter, { binLift, binSquash }: SceneState) {
  if (binLift <= 0.01) {
    return
  }
  const y = BIN_POSITION.y + (1 - binLift) * 22
  p.group(BIN_POSITION.x, y, 1 + binSquash * 0.6, 1 - binSquash, () => {
    p.rect(-7, -20, 14, 20, '#6d6580')
    p.rect(-8, -22, 16, 3, '#8c84a0')
    for (const x of [-4, 0, 4]) {
      p.rect(x - 0.5, -16, 1, 12, '#575069')
    }
  })
}

function drawCounter(p: PixelPainter, palette: DayPalette, left: number) {
  const width = COUNTER_RIGHT_X - left
  p.rect(left, COUNTER_TOP_Y + 3, width, COUNTER_BOTTOM_Y - COUNTER_TOP_Y - 3, palette.counter)
  p.rect(left, COUNTER_TOP_Y, width + 3, 3, palette.counterTop)
  p.fade(0.18, () => p.rect(left, COUNTER_TOP_Y + 3, width, 2, '#000000'))
}
