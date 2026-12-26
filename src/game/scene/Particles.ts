import { clamp } from './motion'
import type { PixelPainter } from './PixelPainter'

interface Particle {
  x: number
  y: number
  speedX: number
  speedY: number
  size: number
  age: number
  lifetime: number
  gravity: number
  color: string
}

export interface BurstOptions {
  count?: number
  colors?: string[]
  speed?: number
  size?: number
  lifetime?: number
  /** Negativa faz subir, como fumaça. */
  gravity?: number
}

const DEFAULT_COLORS = ['#fff7ea', '#ffd05a']

/** Quadradinhos que saem de um ponto e encolhem: brilho, vapor, poeira. */
export class Particles {
  private particles: Particle[] = []

  burst(x: number, y: number, options: BurstOptions = {}): void {
    const { count = 8, colors = DEFAULT_COLORS, speed = 26, size = 3 } = options
    const { lifetime = 0.6, gravity = 20 } = options
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + Math.random()
      const particleSpeed = speed * (0.6 + Math.random() * 0.7)
      this.particles.push({
        x,
        y,
        speedX: Math.cos(angle) * particleSpeed,
        speedY: Math.sin(angle) * particleSpeed * 0.7,
        size,
        age: 0,
        lifetime: lifetime * (0.7 + Math.random() * 0.5),
        gravity,
        color: colors[index % colors.length],
      })
    }
  }

  advance(seconds: number): void {
    for (const particle of this.particles) {
      particle.age += seconds
      particle.x += particle.speedX * seconds
      particle.y += particle.speedY * seconds
      particle.speedY += particle.gravity * seconds
    }
    this.particles = this.particles.filter(({ age, lifetime }) => age < lifetime)
  }

  draw(painter: PixelPainter): void {
    for (const { x, y, size, age, lifetime, color } of this.particles) {
      const currentSize = size * (1 - clamp(age / lifetime) ** 3)
      painter.rect(x - currentSize / 2, y - currentSize / 2, currentSize, currentSize, color)
    }
  }
}
