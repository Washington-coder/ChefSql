import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// O jsdom não desenha em canvas e escreve um erro a cada tentativa. Alguns testes rodam no Node,
// onde o canvas nem existe.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null
}

afterEach(() => {
  cleanup()
})
