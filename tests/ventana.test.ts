import { expect, it } from 'vitest'
import { medidaMinima } from '../src/main/medidas'

it('la ventana no baja de 960×600', () => {
  expect(medidaMinima({ width: 1920, height: 1032 })).toEqual({ minWidth: 960, minHeight: 600 })
})

it.each([
  ['1366×768 al 125 %', { width: 1092, height: 566 }, { minWidth: 960, minHeight: 566 }],
  ['1920×1080 al 200 %', { width: 960, height: 492 }, { minWidth: 960, minHeight: 492 }],
  ['1366×768 al 150 %', { width: 910, height: 464 }, { minWidth: 910, minHeight: 464 }]
])('en una pantalla de %s, la ventana cabe entera', (_pantalla, zona, minima) => {
  expect(medidaMinima(zona)).toEqual(minima)
})
