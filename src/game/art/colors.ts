import type { CustomerMood } from '../patience/patience'

/** Cor de cada letra nos desenhos de pratos, ingredientes e ícones. */
export const PIXEL_COLORS: Record<string, string> = {
  b: '#eaa552',
  B: '#c97c38',
  g: '#7cc25e',
  G: '#3f8f55',
  r: '#ea5a43',
  R: '#b93a35',
  m: '#7b3f33',
  y: '#ffd05a',
  Y: '#e8a033',
  w: '#fff7ea',
  W: '#dccbbb',
  o: '#f58b42',
  p: '#ff9f80',
  n: '#a5643f',
  v: '#9a67b5',
  k: '#2a1a2e',
  c: '#9fdbe0',
  t: '#ecca93',
  E: '#8a6f80',
}

export const INK = '#2a1a2e'
export const CREAM = '#fff7ea'
export const ORANGE = '#f0693f'
export const GOLD = '#ffd05a'

export const MOOD_COLORS: Record<CustomerMood, string> = {
  calm: '#7cc25e',
  waiting: '#ffc94a',
  angry: '#ea5a43',
  eating: '#8cc8ee',
}

export interface DayPalette {
  wall: string
  /** Formas do fundo, em um tom vizinho ao da parede. */
  far: string
  glow: string
  kitchen: string
  kitchenShade: string
  floor: string
  floorEdge: string
  counter: string
  counterTop: string
  furniture: string
  furnitureShade: string
  chair: string
  chairShade: string
  lamp: string
}

/** Cada dia tem uma cor dominante. A cor forte sobra para a comida, os pedidos e as pessoas. */
export const DAY_PALETTES: Record<number, DayPalette> = {
  1: {
    wall: '#ffcd82',
    far: '#f9b968',
    glow: '#ffe4a8',
    kitchen: '#a4514a',
    kitchenShade: '#944541',
    floor: '#d08a60',
    floorEdge: '#c27b53',
    counter: '#6a3145',
    counterTop: '#ffeed2',
    furniture: '#f08a5d',
    furnitureShade: '#d8704a',
    chair: '#8f4a45',
    chairShade: '#743a3e',
    lamp: '#6a3145',
  },
  2: {
    wall: '#e67a60',
    far: '#d6664f',
    glow: '#f3a184',
    kitchen: '#f6d2ae',
    kitchenShade: '#edc39b',
    floor: '#f3c392',
    floorEdge: '#e8b480',
    counter: '#642d41',
    counterTop: '#fff1dc',
    furniture: '#7db7b1',
    furnitureShade: '#5d9792',
    chair: '#8a3f45',
    chairShade: '#6f3040',
    lamp: '#642d41',
  },
  3: {
    wall: '#90c2a2',
    far: '#79ad8f',
    glow: '#bfe2c7',
    kitchen: '#dff0d8',
    kitchenShade: '#cfe5ca',
    floor: '#e8d3a4',
    floorEdge: '#dac392',
    counter: '#2c5a55',
    counterTop: '#fbf3dc',
    furniture: '#ee9468',
    furnitureShade: '#d67a50',
    chair: '#5d8f77',
    chairShade: '#477663',
    lamp: '#2c5a55',
  },
  4: {
    wall: '#4a3576',
    far: '#392862',
    glow: '#251a4a',
    kitchen: '#634a8e',
    kitchenShade: '#594183',
    floor: '#7a589c',
    floorEdge: '#6e4e90',
    counter: '#231a45',
    counterTop: '#f6dca6',
    furniture: '#a593d6',
    furnitureShade: '#8371b8',
    chair: '#e0b469',
    chairShade: '#bd9150',
    lamp: '#f0c878',
  },
}
