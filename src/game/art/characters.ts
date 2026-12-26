import type { PixelArt } from './pixelArt'

/*
 * Personagens montados em peças, para cada parte se mover sozinha. Aqui as letras são papéis,
 * e cada personagem diz a cor delas: s/S pele e sombra, h/H cabelo e aba do boné, c/C roupa e
 * sombra, a avental, w/W branco e sombra, k detalhe.
 */

export const CHEF_ART = {
  hat: [
    '...wwwwww...',
    '.wwwwwwwwww.',
    'wwwwwwwwwwww',
    'wwwwwwwwwwww',
    '.wwwwwwwwww.',
    '..wwwwwwww..',
    '..wwwwwwww..',
    '..WWWWWWWW..',
  ],
  head: [
    '.ssssssssss.',
    'hssssssssssh',
    'hssssssssssh',
    'hssssssssssh',
    'ssssssssssss',
    'sssssSSsssss',
    '.sshhhhhhss.',
    '.shhhhhhhhs.',
    '.shhsssshhs.',
    '..ssssssss..',
  ],
  body: [
    '....aaaa....',
    '.wwwwaawwww.',
    'wwwwwwwwwwww',
    'wwwwwwwwwwww',
    'wwwkwwwwkwww',
    'wwaaaaaaaaww',
    '.waaaaaaaaw.',
    '.waaaaaaaaw.',
    '.waaaaaaaaw.',
    '.waaaaaaaaw.',
    '.waaaaaaaaw.',
    '..aaaaaaaa..',
  ],
} satisfies Record<string, PixelArt>

export const SUPPLIER_ART = {
  cap: ['..cccccccc..', '.cccccccccc.', '.cccccccccc.', 'CCCCCCCCCCCC'],
  head: [
    '.ssssssssss.',
    'hssssssssssh',
    'hssssssssssh',
    'ssssssssssss',
    'sssssSSsssss',
    'ssssssssssss',
    '.ssssssssss.',
    '..ssssssss..',
  ],
  body: [
    '....ssss....',
    '.cccccccccc.',
    'cccccccccccc',
    'cccaccccaccc',
    'cccaaaaaaccc',
    '.ccaaaaaacc.',
    '.ccaaaaaacc.',
    '.ccaaaaaacc.',
    '.ccaaaaaacc.',
    '.ccaaaaaacc.',
  ],
} satisfies Record<string, PixelArt>

/** De perfil, olhando para a direita. O cabelo é uma peça separada, trocável. */
export const PROFILE_ART = {
  head: [
    '..sssssssss.',
    '..ssssssssss',
    '..ssssssssss',
    '..ssssssssss',
    '..ssssssssss',
    '..sssssssssS',
    '..ssssssssss',
    '..ssssssssss',
    '...ssssssss.',
    '....SSSSS...',
  ],
  torso: [
    '..ccccc..',
    '.ccccccc.',
    'cccccccc.',
    'cccccccc.',
    'cccccccc.',
    'cccccccc.',
    'cccccccc.',
    'cccccccc.',
    'CCCCCCCC.',
    'CCCCCCCC.',
  ],
} satisfies Record<string, PixelArt>

/** Encaixa 3 px acima do topo da cabeça de perfil. */
export const HAIR_ART = {
  short: [
    '............',
    '..hhhhhhhhh.',
    '.hhhhhhhhhhh',
    '.hhhhhhhhhhh',
    '.hhhhhhh....',
    '.hhhhh......',
    '.hhhh.......',
    '..hhh.......',
  ],
  long: [
    '............',
    '..hhhhhhhhh.',
    '.hhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hhhhhhhh....',
    'hhhhhh......',
    'hhhhh.......',
    'hhhhh.......',
    'hhhhh.......',
    'hhhhh.......',
    'hhhhh.......',
    'hhhhh.......',
    'hhhh........',
    'hhhh........',
    '.hh.........',
  ],
  bun: [
    'hhhh........',
    'hhhhhhhhhhh.',
    'hhhhhhhhhhhh',
    '.hhhhhhhhhhh',
    '.hhhhhhhh...',
    '.hhhhh......',
    '.hhhh.......',
    '..hh........',
  ],
  curly: [
    '..hh.hh.hh..',
    '.hhhhhhhhhh.',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hhhhhhhhh.h.',
    'hhhhhhh.....',
    'hhhhhh......',
    '.hhhhh......',
    '.hhhh.......',
  ],
  tuft: [
    '.......hhh..',
    '....hhhhhhh.',
    '..hhhhhhhhhh',
    '.hhhhhhhh.h.',
    '.hhhhhh.....',
    '.hhhh.......',
    '.hhhh.......',
    '..hhh.......',
  ],
  beard: [
    '............',
    '............',
    '............',
    '.hhh........',
    '.hhh........',
    '.hhh........',
    '.hhhh.......',
    '..hhh.......',
    '..hhhhh.....',
    '..hhhhhhhhh.',
    '..hhhhhhhhh.',
    '...hhhhhhhh.',
    '....hhhhhh..',
  ],
  cap: [
    '................',
    '...hhhhhhh......',
    '..hhhhhhhhh.....',
    '.hhhhhhhhhh.....',
    '.HHHHHHHHHHHHHHH',
    '.kkkkk..........',
    '.kkkk...........',
    '..kk............',
  ],
} satisfies Record<string, PixelArt>

export type HairStyle = keyof typeof HAIR_ART

export interface CustomerLook {
  hair: HairStyle
  skin: string
  skinShade: string
  hairColor: string
  clothes: string
  clothesShade: string
}

export const CUSTOMER_LOOKS: CustomerLook[] = [
  {
    hair: 'long',
    skin: '#f3bd94',
    skinShade: '#dc9a78',
    hairColor: '#6a3a5c',
    clothes: '#6fa8dc',
    clothesShade: '#4f83bd',
  },
  {
    hair: 'short',
    skin: '#b9774f',
    skinShade: '#965a3d',
    hairColor: '#2f1d2b',
    clothes: '#ffd05a',
    clothesShade: '#e0a637',
  },
  {
    hair: 'tuft',
    skin: '#f6c9a2',
    skinShade: '#dfa37d',
    hairColor: '#d9763a',
    clothes: '#6fbf73',
    clothesShade: '#4a9a5c',
  },
  {
    hair: 'curly',
    skin: '#8c5540',
    skinShade: '#6d3e31',
    hairColor: '#241722',
    clothes: '#fff1e0',
    clothesShade: '#dcc6b4',
  },
  {
    hair: 'bun',
    skin: '#f3bd94',
    skinShade: '#dc9a78',
    hairColor: '#c9c2d3',
    clothes: '#b083cc',
    clothesShade: '#8a5dab',
  },
  {
    hair: 'beard',
    skin: '#e8a67c',
    skinShade: '#c98560',
    hairColor: '#7a4630',
    clothes: '#4a7fa5',
    clothesShade: '#38658a',
  },
  {
    hair: 'long',
    skin: '#a8664a',
    skinShade: '#874b38',
    hairColor: '#30202f',
    clothes: '#f4a261',
    clothesShade: '#d07f42',
  },
  {
    hair: 'short',
    skin: '#f6c9a2',
    skinShade: '#dfa37d',
    hairColor: '#e3b04b',
    clothes: '#5b8c96',
    clothesShade: '#416d78',
  },
]
