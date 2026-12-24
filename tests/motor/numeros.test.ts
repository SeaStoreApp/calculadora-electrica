import { expect, it } from 'vitest'
import { escribirNumero, leerNumero } from '../../src/motor'

/** Lo que se entiende de `texto`, en una línea fácil de comparar. */
function entendido(texto: string): string {
  const lectura = leerNumero(texto)
  if (lectura.tipo === 'numero') return escribirNumero(lectura.valor)
  if (lectura.tipo === 'ambiguo') return lectura.opciones.map(escribirNumero).join(' o ')
  return lectura.tipo
}

it.each([
  ['1,500', '1,5'],
  ['1.500,25', '1500,25'],
  ['0.5', '0,5'],
  ['2.5', '2,5'],
  ['230', '230'],
  ['0', '0'],
  ['0,00', '0'],
  ['007', '7'],
  ['  46 ', '46'],
  ['1.5000', '1,5'],
  ['1500.25', '1500,25'],
  ['1500.250', '1500,25'],
  ['1.500.000', '1500000'],
  ['12.345.678,9', '12345678,9'],
  // Un grupo de miles no puede empezar por cero, así que el punto solo puede ser decimal.
  ['0.500', '0,5'],
  ['0.123', '0,123'],
  // A medio escribir: solo se pueden leer de una forma.
  ['5,', '5'],
  ['5.', '5'],
  [',5', '0,5'],
  ['.5', '0,5']
])('«%s» se entiende como %s', (texto, numero) => {
  expect(entendido(texto)).toBe(numero)
})

it.each([
  ['1.500', '1500 o 1,5'],
  ['12.000', '12000 o 12'],
  ['230.125', '230125 o 230,125'],
  ['01.500', '1500 o 1,5'],
  ['-1.500', '-1500 o -1,5']
])('«%s» es ambiguo: %s', (texto, opciones) => {
  expect(entendido(texto)).toBe(opciones)
})

it.each([
  ['-5', '-5'],
  ['-0,5', '-0,5'],
  ['−5', '-5'],
  ['-0', '0']
])('«%s» se lee con su signo, para poder avisar: %s', (texto, numero) => {
  expect(entendido(texto)).toBe(numero)
})

it.each(['', '   '])('«%s» está vacío', (texto) => {
  expect(entendido(texto)).toBe('vacio')
})

it.each([
  'abc',
  '230 V',
  '10 000',
  '1,2,3',
  '1,500.25',
  '1,500,000',
  '1.50,25',
  '1.50.000',
  '1500.000,5',
  '0.500,25',
  '0.500.000',
  '1..5',
  '--5',
  '5-',
  '+5',
  '-',
  ',',
  '.',
  '1e3',
  '0x10',
  'Infinity',
  'NaN',
  '٣'
])('«%s» no es un número', (texto) => {
  expect(entendido(texto)).toBe('invalido')
})

it('no pierde ninguna cifra ni usa exponentes', () => {
  const largo = `${'123456789'.repeat(9)},${'987654321'.repeat(9)}`
  expect(entendido(largo)).toBe(largo)
  expect(entendido(`0,${'0'.repeat(40)}1`)).toBe(`0,${'0'.repeat(40)}1`)
  expect(entendido(`1${'0'.repeat(40)}`)).toBe(`1${'0'.repeat(40)}`)
})
