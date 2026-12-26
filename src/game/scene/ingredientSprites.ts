import type { FoodName } from '../art/foods'

const INGREDIENT_SPRITES: Record<string, FoodName> = {
  Frango: 'chicken',
  'Carne moída': 'meat',
  Picanha: 'picanha',
  'Filé mignon': 'filet',
  Camarão: 'shrimp',
  Linguiça: 'sausage',
  'Peixe branco': 'fish',
  Salmão: 'salmon',
  Lagosta: 'lobster',
  Pato: 'duck',
  'Ovo caipira': 'egg',
  Alface: 'lettuce',
  Tomate: 'tomato',
  Cebola: 'onion',
  Batata: 'potato',
  Cogumelo: 'mushroom',
  Cenoura: 'carrot',
  Brócolis: 'broccoli',
  Aspargo: 'asparagus',
  Limão: 'lime',
  'Limão-siciliano': 'lemon',
  Laranja: 'orange',
  Alho: 'garlic',
  Açafrão: 'saffron',
  Páprica: 'paprika',
  'Pimenta-do-reino': 'pepper',
  Orégano: 'oregano',
  Manjericão: 'basil',
  Salsinha: 'parsley',
  Cebolinha: 'chives',
  Alecrim: 'rosemary',
  'Trufa negra': 'truffle',
}

/** undefined quando o texto não é um ingrediente conhecido, como um nome criado pelo jogador. */
export function findIngredientSprite(ingredient: string): FoodName | undefined {
  return Object.hasOwn(INGREDIENT_SPRITES, ingredient) ? INGREDIENT_SPRITES[ingredient] : undefined
}
