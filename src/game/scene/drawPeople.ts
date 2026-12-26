import {
  CHEF_ART,
  CUSTOMER_LOOKS,
  HAIR_ART,
  PROFILE_ART,
  SUPPLIER_ART,
  type HairStyle,
} from '../art/characters'
import { CREAM, INK } from '../art/colors'
import { DISH_ART } from '../art/dishes'
import type { CustomerMood } from '../patience/patience'
import { drawCrate, drawShadow } from './drawObjects'
import { getEyeOpening, mix, mixColor, wave, type SceneClock } from './motion'
import type { PixelPainter } from './PixelPainter'
import type { ChefState, GuestState, SupplierState, WaiterState } from './sceneState'

const CHEF_COLORS = {
  s: '#f6c39c',
  S: '#de9d79',
  h: '#6b3a33',
  a: '#f0693f',
  w: CREAM,
  W: '#e6d3c0',
  k: '#c9b3a6',
}
const PANTS = '#4a4363'
const DARK_PANTS = '#33304a'
const CHEF_PANTS = '#3b2d4d'
const ANGRY_SKIN = '#e0533f'
const ANGRY_SKIN_SHADE = '#b83a35'
const ANGRY_TINT = 0.32

interface Point {
  x: number
  y: number
}

/** O braço é feito de blocos presos à grade, para continuar pixel art em qualquer pose. */
function drawArm(p: PixelPainter, shoulder: Point, hand: Point, sleeve: string, skin: string) {
  const steps = Math.max(1, Math.ceil(Math.hypot(hand.x - shoulder.x, hand.y - shoulder.y) / 2))
  for (let step = 0; step <= steps; step += 1) {
    const x = Math.round(mix(shoulder.x, hand.x, step / steps))
    const y = Math.round(mix(shoulder.y, hand.y, step / steps))
    p.rect(x - 1, y - 1, 3, 3, step === steps ? skin : sleeve)
  }
}

function drawEye(p: PixelPainter, x: number, y: number, opening: number) {
  const height = Math.max(0.5, 3 * opening)
  p.rect(x, y + (3 - height) / 2, 1, height, INK)
}

function drawSmilingEye(p: PixelPainter, x: number, y: number) {
  p.rect(x - 1, y + 1, 1, 1, INK)
  p.rect(x, y, 1, 1, INK)
  p.rect(x + 1, y + 1, 1, 1, INK)
}

export function drawChef(p: PixelPainter, clock: SceneClock, chef: ChefState): void {
  const breath = wave(clock, 2.6, 1)
  const squash = chef.squash + breath * 0.014
  const bob = breath * 0.35

  p.group(chef.x, chef.y - chef.hop, 1 + squash, 1 - squash, () => {
    for (const x of [-4, 1]) {
      p.rect(x, -5, 3, 4, CHEF_PANTS)
    }
    p.rect(-5, -2, 4, 2, INK)
    p.rect(1, -2, 4, 2, INK)
    p.art(CHEF_ART.body, -6, -16, CHEF_COLORS)
    p.group((chef.shake + chef.look) * 0.6, bob, 1, 1, () => drawChefHead(p, clock, chef, bob))
    const { s: skin, w: sleeve } = CHEF_COLORS
    drawArm(p, { x: -5, y: -13 }, { x: chef.leftHandX, y: chef.leftHandY + bob }, sleeve, skin)
    drawArm(p, { x: 5, y: -13 }, { x: chef.rightHandX, y: chef.rightHandY + bob }, sleeve, skin)
  })
}

function drawChefHead(p: PixelPainter, clock: SceneClock, chef: ChefState, bob: number) {
  const look = Math.round(chef.look)
  p.art(CHEF_ART.head, -6, -26, CHEF_COLORS)
  for (const x of [-3, 2]) {
    if (chef.isHappy) {
      drawSmilingEye(p, x + look, -23)
    } else {
      drawEye(p, x + look, -23, getEyeOpening(clock, 0))
    }
  }
  if (chef.isSad) {
    p.rect(-4, -24, 2, 1, CHEF_COLORS.h)
    p.rect(2, -24, 2, 1, CHEF_COLORS.h)
  }
  // O chapéu atrasa um pouco em relação à cabeça.
  p.group(-(chef.shake + chef.look) * 0.25, -26 - bob * 0.8 - chef.hatLift, 1, 1, () =>
    p.art(CHEF_ART.hat, -6, -8, CHEF_COLORS),
  )
}

interface ProfileHead {
  hair: HairStyle
  colors: Record<string, string>
  eyeOpening: number
  isSmiling?: boolean
  isFrowning?: boolean
  /** Posição do queixo ao mastigar; 0 fica de boca fechada. */
  chew?: number
}

function drawProfileHead(p: PixelPainter, head: ProfileHead) {
  p.art(PROFILE_ART.head, -6, -33, head.colors)
  if (head.chew) {
    p.rect(3, -26 + head.chew, 3, 1, head.colors.S)
  }
  if (head.isSmiling) {
    drawSmilingEye(p, 3, -29)
  } else {
    drawEye(p, 3, -29, head.eyeOpening)
  }
  if (head.isFrowning) {
    p.rect(1, -30, 2, 1, INK)
    p.rect(3, -29, 2, 1, INK)
  }
  p.art(HAIR_ART[head.hair], -6, -36, head.colors)
}

const WAITER_COLORS = {
  s: '#f3bd94',
  S: '#dc9a78',
  h: '#6fbf5f',
  H: '#3f8f55',
  k: '#4a2c3d',
  c: '#6fbf5f',
  C: '#549f4c',
}

export function drawWaiter(p: PixelPainter, clock: SceneClock, waiter: WaiterState): void {
  const { walk, step } = waiter
  const stepLift = Math.abs(Math.sin(step)) * 1.3 * walk
  const breath = wave(clock, 2.4, 0.2, 1) * (1 - walk)

  drawShadow(p, waiter.x, waiter.y, 8)
  p.group(waiter.x, waiter.y, waiter.direction, 1, () => {
    drawWaiterLeg(p, step + Math.PI, walk, stepLift, DARK_PANTS)
    drawWaiterLeg(p, step, walk, stepLift, PANTS)
    p.group(0, -stepLift - breath, 1 + waiter.squash, 1 - waiter.squash, () => {
      p.art(PROFILE_ART.torso, -5, -18, WAITER_COLORS)
      p.rect(0, -14, 4, 8, CREAM)
      p.group(walk * 0.8, 5 + Math.sin(step * 2 - 0.8) * 0.4 * walk, 1, 1, () =>
        drawProfileHead(p, {
          hair: 'cap',
          colors: WAITER_COLORS,
          eyeOpening: getEyeOpening(clock, 2),
          isSmiling: waiter.isHappy,
        }),
      )
      drawWaiterArm(p, waiter)
    })
  })
}

function drawWaiterLeg(
  p: PixelPainter,
  phase: number,
  walk: number,
  stepLift: number,
  color: string,
) {
  const swing = Math.sin(phase) * 4 * walk
  const footLift = Math.max(0, Math.cos(phase)) * 2.4 * walk
  p.rect(-2 + swing * 0.45, -9 - stepLift * 0.3, 3, 5, color)
  p.rect(-2 + swing * 0.8, -5 - footLift, 3, 4, color)
  p.rect(-2 + swing, -2 - footLift, 5, 2, INK)
}

function drawWaiterArm(p: PixelPainter, waiter: WaiterState) {
  const { armLift, reach, step, walk } = waiter
  const hand = {
    x: mix(-1 + Math.sin(step) * 3 * walk, 8, armLift) + reach * 4,
    y: mix(-8, -13 - reach * 4, armLift),
  }
  drawArm(p, { x: -1, y: -15 }, hand, WAITER_COLORS.C, WAITER_COLORS.s)
  if (armLift <= 0.4) {
    return
  }
  p.group(hand.x + 2, hand.y - 2, 1, 1, () => {
    p.rect(-5, 0, 12, 1, '#dcd6e6')
    if (waiter.dish !== null) {
      const bounce = Math.abs(Math.sin(step)) * 0.5 * walk
      p.standingArt(DISH_ART[waiter.dish], 1 - waiter.dishLag, -bounce)
    }
  })
}

export function drawGuest(
  p: PixelPainter,
  clock: SceneClock,
  guest: GuestState,
  mood: CustomerMood,
  seat: { x: number; y: number; direction: 1 | -1; seed: number },
): void {
  const look = CUSTOMER_LOOKS[guest.look]
  const breath = wave(clock, 2.1, 1, seat.seed * 1.3)
  const tremble = mood === 'angry' ? wave(clock, 34, 0.35, seat.seed) : 0
  const tap = mood === 'waiting' ? Math.max(0, wave(clock, 9, 1.6, seat.seed)) : 0
  const bite = mood === 'eating' ? 0.5 + wave(clock, 3.4, 0.5, seat.seed) : 0
  const squash = guest.squash + breath * 0.012
  const colors = {
    s: mixColor(look.skin, ANGRY_SKIN, guest.redness * ANGRY_TINT),
    S: mixColor(look.skinShade, ANGRY_SKIN_SHADE, guest.redness * ANGRY_TINT),
    h: look.hairColor,
    c: look.clothes,
    C: look.clothesShade,
  }

  p.group(seat.x + tremble, seat.y, seat.direction, 1, () => {
    p.rect(-3, -13, 9, 3, PANTS)
    p.rect(4, -11, 3, 9, PANTS)
    p.rect(4, -2 - tap * 0.4, 5, 2, INK)
    if (guest.hop > 0) {
      p.rect(-4, -13 - guest.hop, 7, guest.hop + 1, PANTS)
    }
    p.group(0, -12 - guest.hop, 1 + squash, 1 - squash, () => {
      p.art(PROFILE_ART.torso, -5, -11, colors)
      p.group(mood === 'angry' ? 1 : bite * 0.8, 12 - breath * 0.2, 1, 1, () =>
        drawProfileHead(p, {
          hair: look.hair,
          colors,
          eyeOpening: getEyeOpening(clock, seat.seed),
          isSmiling: guest.isHappy,
          isFrowning: mood === 'angry' && !guest.isHappy,
          chew: mood === 'eating' && bite < 0.5 ? 0.6 + wave(clock, 14, 0.4) : 0,
        }),
      )
      drawGuestArm(p, guest, mood, { bite, tap, wave: wave(clock, 12, 2, seat.seed) }, colors)
    })
  })
}

function drawGuestArm(
  p: PixelPainter,
  guest: GuestState,
  mood: CustomerMood,
  motion: { bite: number; tap: number; wave: number },
  colors: Record<string, string>,
) {
  const shoulder = { x: 0, y: -5 }
  if (guest.isHappy) {
    drawArm(p, { x: 0, y: -7 }, { x: 6, y: -14 + motion.wave }, colors.C, colors.s)
  } else if (mood === 'eating') {
    const hand = { x: mix(9, 6, motion.bite), y: mix(-4, -11, motion.bite) }
    drawArm(p, shoulder, hand, colors.C, colors.s)
    p.rect(Math.round(hand.x) + 1, Math.round(hand.y) - 4, 1, 3, CREAM)
  } else if (mood === 'angry') {
    drawArm(p, shoulder, { x: 5, y: -2 }, colors.C, colors.C)
    drawArm(p, { x: 5, y: -2 }, { x: 1, y: -3 }, colors.C, colors.s)
  } else {
    drawArm(p, shoulder, { x: 8, y: -4 - motion.tap }, colors.C, colors.s)
  }
}

const SUPPLIER_COLORS = {
  c: '#5a92c9',
  C: '#3e6f9f',
  a: '#3e6f9f',
  s: '#b9774f',
  S: '#965a3d',
  h: '#2f1d2b',
}
const SUPPLIER_CAP_COLORS = { c: '#ffd05a', C: '#e8a033' }

export function drawSupplier(p: PixelPainter, clock: SceneClock, supplier: SupplierState): void {
  const { walk, step, crateLift, crate } = supplier
  const stride = Math.sin(step) * 2.2 * walk
  const breath = wave(clock, 2.3, 0.012, 4)

  drawShadow(p, supplier.x, supplier.y, 9)
  p.group(supplier.x, supplier.y, 1, 1, () => {
    p.rect(-4, -5 - Math.max(0, stride), 3, 5, CHEF_PANTS)
    p.rect(1, -5 - Math.max(0, -stride), 3, 5, CHEF_PANTS)
    p.group(0, -Math.abs(Math.cos(step)) * 1.2 * walk, 1 + breath, 1 - breath, () => {
      p.art(SUPPLIER_ART.body, -6, -14, SUPPLIER_COLORS)
      p.art(SUPPLIER_ART.head, -6, -22, SUPPLIER_COLORS)
      const eyeOpening = getEyeOpening(clock, 5)
      drawEye(p, -3, -20, eyeOpening)
      drawEye(p, 2, -20, eyeOpening)
      p.art(SUPPLIER_ART.cap, -6, -25, SUPPLIER_CAP_COLORS)
      if (crate !== null) {
        drawCrate(p, 0, -5 - crateLift * 24, crate)
      }
      const { c: sleeve, s: skin } = SUPPLIER_COLORS
      for (const side of [-1, 1]) {
        const hand = { x: side * mix(6, 7, crateLift), y: mix(-7, -25, crateLift) }
        drawArm(p, { x: side * 6, y: -11 }, hand, sleeve, skin)
      }
    })
  })
}
