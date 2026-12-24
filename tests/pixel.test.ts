import { expect, it } from 'vitest'
import { medidaPixel } from '../src/renderer/tema/pixel'

it.each([1, 1.25, 1.5, 1.75, 2, 2.25, 3])('a escala %d, cada píxel del dibujo ocupa un número entero de la pantalla', (escala) => {
  for (const deseada of [2, 3]) {
    const enPantalla = medidaPixel(deseada, escala) * escala
    expect(enPantalla).toBeCloseTo(Math.round(enPantalla), 6)
    expect(Math.abs(enPantalla - deseada * escala)).toBeLessThanOrEqual(0.5)
  }
})

it('nunca desaparece, aunque la escala sea muy pequeña', () => {
  expect(medidaPixel(2, 0.2)).toBe(5)
})
