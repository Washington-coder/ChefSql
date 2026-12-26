import type { SceneTable } from './sceneEvents'

const SAMPLE_TABLES: Record<number, SceneTable[]> = {
  1: [
    createSample(1, { people: 1, dish: 'Suco de limão' }),
    createSample(2, { dish: 'Salada caprese', mood: 'waiting', patienceLeft: 0.45 }),
    createSample(3, { dish: 'Hambúrguer artesanal' }),
  ],
  2: [
    createSample(1, { dish: 'Moqueca de camarão' }),
    createSample(2, { dish: 'Hambúrguer artesanal', mood: 'angry', patienceLeft: 0 }),
    createSample(3, { dish: 'Frango grelhado', mood: 'eating', rating: 5 }),
    createSample(4, { people: 1, dish: 'Omelete de ervas', mood: 'waiting', patienceLeft: 0.4 }),
  ],
  3: [],
  4: [
    createSample(1, { dish: 'Risoto de açafrão' }),
    createSample(2, { dish: 'Lagosta grelhada', isVip: true }),
    createSample(3, { dish: 'Filé trufado', mood: 'eating', rating: 4, isVip: true }),
    createSample(4, { dish: 'Salmão ao limão', mood: 'waiting', patienceLeft: 0.5 }),
  ],
}

function createSample(table: number, details: Partial<SceneTable>): SceneTable {
  return {
    customerId: table,
    table,
    people: 2,
    mood: 'calm',
    patienceLeft: 0.9,
    dish: null,
    isVip: false,
    rating: null,
    ...details,
  }
}

/** Clientes de mentira para mostrar um cenário fora da partida. */
export function getSampleTables(day: number): SceneTable[] {
  return SAMPLE_TABLES[day]
}
