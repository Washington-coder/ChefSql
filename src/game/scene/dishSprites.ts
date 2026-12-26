import type { DishName } from '../art/dishes'

const DISH_SPRITES: Record<string, DishName> = {
  'Filé com fritas': 'steak-and-fries',
  'Suco de limão': 'lime-juice',
  'Moqueca de camarão': 'shrimp-moqueca',
  'Salada caprese': 'caprese-salad',
  'Hambúrguer artesanal': 'craft-burger',
  'Frango grelhado': 'grilled-chicken',
  'Filé ao molho': 'filet-in-sauce',
  'Camarão ao alho': 'garlic-shrimp',
  'Salada da casa': 'house-salad',
  'Omelete de ervas': 'herb-omelet',
  'Frango com legumes': 'chicken-with-vegetables',
  'Linguiça acebolada': 'sausage-with-onions',
  'Purê da casa': 'house-puree',
  'Salmão ao limão': 'lemon-salmon',
  'Risoto de açafrão': 'saffron-risotto',
  'Filé trufado': 'truffled-filet',
  'Pato com laranja': 'duck-with-orange',
  'Lagosta grelhada': 'grilled-lobster',
}

/** Nome do desenho do prato em `DISH_ART`. */
export function getDishSprite(dish: string): DishName {
  const sprite = findDishSprite(dish)
  if (sprite === undefined) {
    throw new Error(`Dish "${dish}" has no sprite`)
  }
  return sprite
}

/** undefined quando o texto não é um prato do jogo. */
export function findDishSprite(dish: string): DishName | undefined {
  return Object.hasOwn(DISH_SPRITES, dish) ? DISH_SPRITES[dish] : undefined
}
