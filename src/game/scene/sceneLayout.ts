/** Posições em pixels da arte original (480×162). O Phaser amplia tudo de uma vez pelo `zoom`. */
export const SCENE_WIDTH = 480
export const SCENE_HEIGHT = 162

/** Em todo quadro de 64×64, os pés do personagem ficam no centro, 2 px acima da borda de baixo. */
export const CHARACTER_ORIGIN = { x: 0.5, y: 62 / 64 }

export const CHEF_POSITION = { x: 78, y: 102 }
export const COUNTER_DISH_POSITION = { x: 144, y: 84 }
export const WAITER_START_X = 164
export const WAITER_FLOOR_Y = 158

export const TABLE_CENTERS_X = [216, 288, 360, 432]
/** No quiosque só cabem duas mesas, por causa da placa do cardápio. */
export const KIOSK_TABLE_CENTERS_X = [226, 316]
export const SUPPLIER_POSITION = { x: 368, y: 152 }
/** Canto do quadro da geladeira aberta, para cobrir exatamente a geladeira do cenário. */
export const FRIDGE_POSITION = { x: 0, y: 19 }
export const FRIDGE_GLOW_POSITION = { x: 26, y: 72 }
/** A lixeira sobe por trás da bancada, ao lado do chef. */
export const TRASH_POSITION = { x: 120, hiddenY: 150, visibleY: 116 }
export const TABLE_FLOOR_Y = 128
/** Distância do centro da mesa até o centro do quadro de cada cliente. */
export const SEAT_OFFSET_X = 18
export const TABLE_DISH_Y = 99
export const STATUS_Y = 66
/** Onde o garçom para, à esquerda da mesa, para a bandeja alcançar o prato. */
export const WAITER_REACH_X = 24

/** Ordem de desenho: o número maior fica na frente. */
export const DEPTH = {
  background: 0,
  fridge: 5,
  trash: 8,
  chef: 10,
  counter: 20,
  counterDish: 30,
  customer: 40,
  table: 50,
  tableDish: 60,
  status: 70,
  waiter: 80,
  tray: 90,
  effect: 100,
}
