import { DAY_PALETTES, GOLD, INK } from '../art/colors'
import { drawBackdrop } from './drawBackdrops'
import { drawKitchen } from './drawKitchen'
import {
  drawChair,
  drawCrate,
  drawNumberTag,
  drawShadow,
  drawTableStatus,
  drawTableTop,
} from './drawObjects'
import { drawGuest, drawSupplier, drawWaiter } from './drawPeople'
import { wave } from './motion'
import type { Particles } from './Particles'
import type { PixelPainter } from './PixelPainter'
import { FLOOR_Y, SCENE_HEIGHT, SCENE_WIDTH, SEAT_OFFSET_X, SHOWCASE_Y } from './sceneLayout'
import type { FlyingItem, SceneState, TableState } from './sceneState'

const JOIN_DOTS = 8

/** Desenha um quadro inteiro. `visibleWidth` é a largura da tela em pixels de arte. */
export function drawScene(
  p: PixelPainter,
  state: SceneState,
  particles: Particles,
  visibleWidth: number,
): void {
  const palette = DAY_PALETTES[state.day]
  const margin = Math.floor((visibleWidth - SCENE_WIDTH) / 2)
  const left = -margin
  const right = visibleWidth - margin

  p.group(margin, 0, 1, 1, () => {
    p.rect(left, 0, visibleWidth, SCENE_HEIGHT, palette.wall)
    drawBackdrop(p, state, palette, right)
    p.rect(left, FLOOR_Y, visibleWidth, SCENE_HEIGHT - FLOOR_Y, palette.floor)
    p.rect(left, FLOOR_Y, visibleWidth, 1, palette.floorEdge)
    drawKitchen(p, state, palette, left)
    state.tables.forEach((table) => drawTable(p, state, table))
    if (state.supplier !== null) {
      drawSupplier(p, state.clock, state.supplier)
    }
    drawWaiter(p, state.clock, state.waiter)
    drawJoinLine(p, state)
    state.items.forEach((item) => drawItem(p, item))
    drawNumberTag(p, state.tag)
    particles.draw(p)
  })
}

function drawTable(p: PixelPainter, { clock, day }: SceneState, table: TableState) {
  const palette = DAY_PALETTES[day]
  if (table.scale <= 0) {
    return
  }
  p.group(0, (1 - table.scale) * 40, 1, 1, () => {
    drawShadow(p, table.x, FLOOR_Y, 20)
    for (const [seat, direction] of [-1, 1].entries()) {
      const x = table.x + direction * SEAT_OFFSET_X
      const facing = direction === -1 ? 1 : -1
      drawChair(p, x, facing, palette)
      const guest = table.guests.at(seat)
      if (guest !== undefined) {
        const seed = guest.look + table.data.table
        drawGuest(p, clock, guest, table.data.mood, { x, y: FLOOR_Y, direction: facing, seed })
      }
    }
    drawTableTop(p, table, palette)
  })
  p.fade(table.scale, () => drawTableStatus(p, clock, table, palette))
}

function drawItem(p: PixelPainter, { look, x, y, lift, scale }: FlyingItem) {
  if (scale <= 0) {
    return
  }
  p.group(x, y - lift, scale, scale, () => {
    if (look.type === 'crate') {
      drawCrate(p, 0, 0, look.food)
    } else if (look.type === 'art') {
      p.standingArt(look.art, 0, 0)
    } else {
      p.roundedRect(-3, -3, 6, 6, look.color)
      p.rect(-1.5, -0.5, 1, 1, INK)
      p.rect(0.5, -0.5, 1, 1, INK)
    }
  })
}

function drawJoinLine(p: PixelPainter, { joinLine, clock }: SceneState) {
  for (let dot = 0; dot < Math.floor(JOIN_DOTS * joinLine); dot += 1) {
    p.rect(37 + dot * 5.2, SHOWCASE_Y - 5 + wave(clock, 6, 0.8, dot), 2, 2, GOLD)
  }
}
