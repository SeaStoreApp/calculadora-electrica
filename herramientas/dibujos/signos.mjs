// La Ω, el ≈ y la φ que no trae la letra Jersey 15, dibujados en su misma rejilla: 27 píxeles por cuerpo de letra, 15 de
// alto las mayúsculas y trazos de 4×3. En pantalla toman el color y el tamaño del texto.
import { Lienzo } from './lienzo.mjs'
import { C } from './paleta.mjs'

const signo = (filas) => {
  const l = new Lienzo(filas[0].length, filas.length)
  l.sprite(0, 0, filas, { '#': C.blanco })
  return l
}

export const ohmio = () =>
  signo([
    '...#######...',
    '..#########..',
    '.###########.',
    '.####...####.',
    '####.....####',
    '####.....####',
    '####.....####',
    '####.....####',
    '####.....####',
    '.####...####.',
    '.####...####.',
    '..###...###..',
    '#####...#####',
    '#####...#####',
    '#####...#####'
  ])

export const aproximado = () =>
  signo([
    '.####....##',
    '###########',
    '##....####.',
    '...........',
    '...........',
    '.####....##',
    '###########',
    '##....####.'
  ])

/** Minúscula: el cuerpo mide lo que una «o», y el palo sobresale cuatro píxeles por arriba y por abajo. */
export const fi = () =>
  signo([
    '......###......',
    '......###......',
    '......###......',
    '......###......',
    '..###########..',
    '.#############.',
    '.#############.',
    '####..###..####',
    '####..###..####',
    '####..###..####',
    '####..###..####',
    '####..###..####',
    '.#############.',
    '.#############.',
    '..###########..',
    '......###......',
    '......###......',
    '......###......',
    '......###......'
  ])
