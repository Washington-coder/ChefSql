import { CREAM, GOLD, INK, MOOD_COLORS, ORANGE, type DayPalette } from '../art/colors'
import { DISH_ART } from '../art/dishes'
import type { FoodName } from '../art/foods'
import { ICON_ART } from '../art/icons'
import type { CustomerMood } from '../patience/patience'
import { getDishSprite } from './dishSprites'
import { wave, type SceneClock } from './motion'
import type { PixelPainter } from './PixelPainter'
import { FLOOR_Y, ORDER_Y, STATUS_Y, TABLE_TOP_Y } from './sceneLayout'
import type { NumberTag, TableState } from './sceneState'

const WOOD = '#b9764a'
const WOOD_SHADE = '#9a5d3c'
const CRATE_COLORS: Partial<Record<FoodName, [string, string]>> = {
  potato: ['#ecca93', '#eaa552'],
  tomato: ['#ea5a43', '#ff8a6a'],
  carrot: ['#f58b42', '#ffb070'],
  onion: ['#9a67b5', '#bd8fd4'],
  egg: ['#fff7ea', '#dccbbb'],
}
const LEAFY_COLORS: [string, string] = ['#3f8f55', '#7cc25e']

export function drawShadow(p: PixelPainter, x: number, y: number, radius: number): void {
  p.fade(0.16, () => {
    p.rect(x - radius, y - 1, radius * 2, 2, INK)
    p.rect(x - radius + 2, y - 2, radius * 2 - 4, 4, INK)
  })
}

export function drawCrate(p: PixelPainter, x: number, y: number, food: FoodName, fill = 1): void {
  const colors = CRATE_COLORS[food] ?? LEAFY_COLORS
  p.group(x, y, 1, 1, () => {
    for (let index = 0; index < 4; index += 1) {
      const top = -7 - fill * 3 - (index % 2) * fill
      p.rect(-7 + index * 3.5, top, 3.5, -4 - top, colors[index % 2])
    }
    p.rect(-8, -7, 16, 7, WOOD)
    p.rect(-8, -4, 16, 1, WOOD_SHADE)
  })
}

export function drawChair(p: PixelPainter, x: number, direction: number, palette: DayPalette) {
  p.group(x, FLOOR_Y, direction, 1, () => {
    p.rect(-9, -24, 2, 24, palette.chair)
    p.rect(-9, -24, 3, 2, palette.chair)
    p.rect(-9, -10, 12, 2, palette.chair)
    p.rect(1, -8, 2, 8, palette.chairShade)
  })
}

export function drawTableTop(p: PixelPainter, table: TableState, palette: DayPalette): void {
  const { x, data, plate, plateSquash } = table
  p.rect(x - 1, 78, 2, 12, palette.chairShade)
  p.rect(x - 5, 90, 10, 2, palette.chairShade)
  p.rect(x - 10, TABLE_TOP_Y, 20, 2, CREAM)
  p.rect(x - 9, TABLE_TOP_Y + 2, 18, 4, CREAM)
  p.rect(x - 9, TABLE_TOP_Y + 5, 18, 1, '#ead9c6')

  const signWidth = String(data.table).length * 4 + 3
  p.rect(x - Math.ceil(signWidth / 2), 80, signWidth, 8, ORANGE)
  p.number(data.table, x, 81.5, CREAM)
  if (plate !== null) {
    p.group(x, TABLE_TOP_Y, 1 + plateSquash, 1 - plateSquash, () =>
      p.standingArt(DISH_ART[plate], 0, 0),
    )
  }
}

/** Rosto e barra da paciência, com o pedido em cima. Depois de servida, a mesa mostra a nota. */
export function drawTableStatus(
  p: PixelPainter,
  clock: SceneClock,
  table: TableState,
  palette: DayPalette,
): void {
  const { x, data } = table
  p.group(x, STATUS_Y + wave(clock, 1.8, 0.35, data.table), 1, 1, () => {
    p.fade(0.35, () => p.rect(-6, 1, 18, 3, palette.counter))
    p.rect(-6, 1, 18 * table.patience, 3, MOOD_COLORS[data.mood])
    drawMoodFace(p, data.mood)
  })
  const orderY = ORDER_Y + wave(clock, 2, 0.9, data.table * 2)
  if (table.orderScale > 0 && data.dish !== null) {
    drawOrder(p, { x, y: orderY, dish: data.dish, isVip: data.isVip, scale: table.orderScale })
  }
  if (table.ratingScale > 0 && data.rating !== null) {
    drawRating(p, x, data.rating, table.ratingScale)
  }
}

function drawFaceShape(p: PixelPainter, color: string, margin: number) {
  p.rect(-14 - margin, -1 - margin, 7 + margin * 2, 7 + margin * 2, color)
  p.rect(-13 - margin, -2 - margin, 5 + margin * 2, 9 + margin * 2, color)
  p.rect(-15 - margin, -margin, 9 + margin * 2, 5 + margin * 2, color)
}

function drawMoodFace(p: PixelPainter, mood: CustomerMood) {
  if (mood === 'angry') {
    // Um halo claro, para o vermelho não sumir na parede terracota do Dia 2.
    drawFaceShape(p, CREAM, 1)
  }
  drawFaceShape(p, MOOD_COLORS[mood], 0)
  p.rect(-13, 1, 1, 1, INK)
  p.rect(-9, 1, 1, 1, INK)
  if (mood === 'waiting') {
    p.rect(-12, 4, 3, 1, INK)
    return
  }
  const isAngry = mood === 'angry'
  p.rect(-12, isAngry ? 3 : 4, 3, 1, INK)
  p.rect(-13, isAngry ? 4 : 3, 1, 1, INK)
  p.rect(-9, isAngry ? 4 : 3, 1, 1, INK)
}

function drawOrder(
  p: PixelPainter,
  order: { x: number; y: number; dish: string; isVip: boolean; scale: number },
) {
  const color = order.isVip ? GOLD : '#fffaf0'
  const art = DISH_ART[getDishSprite(order.dish)]
  p.group(order.x, order.y, order.scale, order.scale, () => {
    p.roundedRect(-9, -19, 18, 16, color)
    p.rect(-1.5, -3, 3, 1.5, color)
    p.rect(-0.5, -1.5, 1, 1.5, color)
    p.art(art, -6, -11 - Math.round(art.length / 2))
  })
}

function drawRating(p: PixelPainter, x: number, rating: number, scale: number) {
  if (rating === 0) {
    p.standingArt(ICON_ART['star-empty'], x, ORDER_Y, scale)
    return
  }
  p.group(x, ORDER_Y, scale, scale, () => {
    p.standingArt(ICON_ART.star, -4, 0)
    p.group(7, -7, 1.4, 1.4, () => p.number(rating, 0, 0, CREAM))
  })
}

export function drawNumberTag(p: PixelPainter, tag: NumberTag): void {
  if (tag.scale <= 0) {
    return
  }
  const value = Math.round(tag.value)
  const width = String(value).length * 6 + 6
  p.group(tag.x, tag.y, tag.scale, tag.scale, () => {
    p.roundedRect(-width / 2, -13, width, 11, GOLD)
    p.rect(-1, -2, 2, 2, GOLD)
    p.group(0, -11, 1.4, 1.4, () => p.number(value, 0.5, 0, INK))
  })
}
