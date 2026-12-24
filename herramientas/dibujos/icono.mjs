// Icono de la Calculadora para Windows. El de 64 es el aprobado, que viene de SeaStore; los pequeños están
// dibujados aparte, con menos detalle, y no se reducen de él.
import { Buffer } from 'node:buffer'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { leerPng, Lienzo } from './lienzo.mjs'
import { C, ORO } from './paleta.mjs'

const [sombra, medio, base, luz] = ORO

// Todas las medidas, en píxeles. El rayo: b, con luz · c, canto en sombra.
const DIBUJOS = {
  16: {
    cuerpo: [2, 12],
    borde: 1,
    pantalla: { x: 4, y: 2, ancho: 8, alto: 6, agua: 1 },
    teclas: { y: 9, ancho: 2, alto: 1, hueco: 1 },
    rayo: { x: 6, y: 2, filas: ['..bb', '.bb.', 'bbbb', '.bb.', 'bb..'] }
  },
  24: {
    cuerpo: [3, 19],
    borde: 2,
    pantalla: { x: 5, y: 2, ancho: 14, alto: 10, agua: 2 },
    teclas: { y: 13, ancho: 4, alto: 2, hueco: 1 },
    rayo: { x: 9, y: 3, filas: ['...bbc', '..bbc.', '.bbc..', '.bbbbc', '...bbc', '..bbc.', '..bc..', '.bc...'] }
  },
  32: {
    cuerpo: [4, 24],
    borde: 2,
    pantalla: { x: 6, y: 3, ancho: 19, alto: 13, agua: 3 },
    teclas: { y: 17, ancho: 5, alto: 3, hueco: 1, entre: 2 },
    rayo: {
      x: 11,
      y: 4,
      filas: ['....bbbc', '...bbbc.', '...bbbc.', '..bbbc..', '..bbbbbc', '.....bbc', '....bbc.', '...bbc..', '...bc...', '..bc....']
    }
  },
  48: {
    cuerpo: [7, 34],
    borde: 2,
    pantalla: { x: 10, y: 4, ancho: 28, alto: 18, agua: 4 },
    teclas: { y: 24, ancho: 8, alto: 5, hueco: 2 },
    rayo: {
      x: 18,
      y: 5,
      filas: [
        '.....bbbbc',
        '....bbbbc.',
        '....bbbbc.',
        '...bbbbc..',
        '...bbbbc..',
        '..bbbbbbbc',
        '..bbbbbbc.',
        '....bbbc..',
        '....bbc...',
        '...bbbc...',
        '...bbc....',
        '..bbc.....',
        '..bc......',
        '.bc.......'
      ]
    }
  }
}

function pequeno(lado) {
  const { cuerpo, borde, pantalla, teclas, rayo } = DIBUJOS[lado]
  const [x, ancho] = cuerpo
  const l = new Lienzo(lado, lado)

  // Cuerpo: luz arriba y a la izquierda, sombra abajo y a la derecha
  l.rect(x, 0, ancho, lado, borde > 1 ? sombra : medio)
  l.rect(x, 0, ancho - 1, lado - 1, luz)
  l.rect(x + 1, 1, ancho - 2, lado - 2, borde > 1 ? medio : base)
  l.rect(x + 1, 1, ancho - 1 - borde, lado - 1 - borde, base)
  for (const i of [x, x + ancho - 1]) for (const j of [0, lado - 1]) l.punto(i, j, undefined)
  if (lado > 32)
    for (const [i, j] of [[0, 1], [1, 0]])
      for (const a of [x + i, x + ancho - 1 - i]) for (const b of [j, lado - 1 - j]) l.punto(a, b, undefined)

  // Pantalla, con el rayo cayendo sobre el mar
  const { agua } = pantalla
  const orilla = pantalla.y + pantalla.alto - agua
  l.rect(pantalla.x, pantalla.y, pantalla.ancho, pantalla.alto, C.noche)
  if (lado > 16) l.rect(pantalla.x, pantalla.y, pantalla.ancho, 1, sombra)
  l.rect(pantalla.x, orilla, pantalla.ancho, agua, C.verde1)
  if (agua > 1)
    for (let i = 0; i < pantalla.ancho; i++) l.punto(pantalla.x + i, orilla - (Math.floor((i + 1) / 4) % 2), C.verde2)
  l.sprite(rayo.x, rayo.y, rayo.filas, { b: luz, c: base })

  // Teclas: tres columnas, y la de resultado en coral, el doble de alta
  const { entre = teclas.hueco } = teclas
  const tecla = (i, j, alto, cara, canto) => {
    const [a, b] = [pantalla.x + i * (teclas.ancho + entre), teclas.y + j * (teclas.alto + teclas.hueco)]
    if (teclas.alto > 4) l.rect(a, b, teclas.ancho, alto, sombra)
    if (teclas.alto > 1) l.rect(a, b, teclas.ancho, alto - (teclas.alto > 4 ? 1 : 0), canto)
    l.rect(a, b, teclas.ancho, alto - (teclas.alto > 4 ? 2 : teclas.alto > 1 ? 1 : 0), cara)
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (i < 2 || j < 1) tecla(i, j, teclas.alto, C.blanco, C.agua6)
  tecla(2, 1, 2 * teclas.alto + teclas.hueco, C.coral2, C.coral1)
  return l
}

function aprobado() {
  const { ancho, alto, pixeles } = leerPng(readFileSync(resolve(import.meta.dirname, '../../recursos/icono.png')))
  const l = new Lienzo(ancho, alto)
  l.pixeles = pixeles.map((color) => (color & 255 ? `#${(color >>> 8).toString(16).padStart(6, '0')}` : undefined))
  return l
}

const dibujo = (lado) => (lado === 64 ? aprobado() : pequeno(lado))

/** Un dibujo ampliado un número entero de veces y centrado en una imagen, sin suavizado. */
export function centrado(ancho, alto, lado, veces, fondo) {
  const l = new Lienzo(ancho, alto, fondo)
  const [x, y] = [ancho, alto].map((total) => Math.floor((total - lado * veces) / 2))
  dibujo(lado).pixeles.forEach((color, i) => {
    if (color) l.rect(x + (i % lado) * veces, y + Math.floor(i / lado) * veces, veces, veces, color)
  })
  return l
}

// Tamaño del icono → dibujo que mejor cabe y cuántas veces se amplía
const ICONOS = {
  16: [16, 1], 20: [16, 1], 24: [24, 1], 30: [24, 1], 32: [32, 1], 36: [32, 1], 40: [32, 1], 48: [48, 1],
  60: [48, 1], 64: [64, 1], 72: [64, 1], 80: [64, 1], 96: [48, 2], 256: [64, 4]
}
// Escala en % → [tamaño, dibujo, veces]
const ESCALAS = {
  Square44x44Logo: { 100: [44, 32, 1], 125: [55, 48, 1], 150: [66, 64, 1], 200: [88, 64, 1], 400: [176, 64, 2] },
  StoreLogo: { 100: [50, 48, 1], 125: [63, 48, 1], 150: [75, 64, 1], 200: [100, 64, 1], 400: [200, 64, 2] },
  Square150x150Logo: { 100: [150, 48, 2], 125: [188, 64, 2], 150: [225, 48, 3], 200: [300, 64, 3], 400: [600, 64, 6] },
  Wide310x150Logo: { 100: [150, 48, 2], 200: [300, 64, 3], 400: [600, 64, 6] }
}

/** Las imágenes que lleva dentro el paquete, con los nombres que Windows espera. */
export const PAQUETE = Object.fromEntries([
  ...Object.entries(ICONOS).flatMap(([tamano, [lado, veces]]) =>
    ['', '_altform-unplated', '_altform-lightunplated'].map((tema) => [
      `Square44x44Logo.targetsize-${tamano}${tema}`,
      () => centrado(+tamano, +tamano, lado, veces)
    ])
  ),
  ...Object.entries(ESCALAS).flatMap(([nombre, escalas]) =>
    Object.entries(escalas).map(([escala, [alto, lado, veces]]) => [
      `${nombre}.scale-${escala}`,
      () => {
        const ancho = nombre.startsWith('Wide') ? (alto * 310) / 150 : alto
        return centrado(ancho, alto, lado, veces, nombre === 'Square44x44Logo' ? undefined : C.fondo)
      }
    ])
  )
])

/** El icono grande de la ficha de la Microsoft Store. */
export const ficha = () => centrado(300, 300, 64, 4, C.fondo)

/** Archivo .ico del programa y de la ventana. */
export function ico() {
  const imagenes = [
    ...[16, 24, 32, 48, 64].map((lado) => ({ lado, datos: mapaDeBits(dibujo(lado)) })),
    { lado: 256, datos: centrado(256, 256, 64, 4).png() }
  ]
  const cabecera = Buffer.alloc(6 + 16 * imagenes.length)
  cabecera.writeUInt16LE(1, 2) // tipo: icono
  cabecera.writeUInt16LE(imagenes.length, 4)
  let posicion = cabecera.length
  imagenes.forEach(({ lado, datos }, i) => {
    const entrada = 6 + 16 * i
    cabecera.set([lado % 256, lado % 256], entrada) // 256 se escribe como 0
    cabecera.writeUInt16LE(1, entrada + 4)
    cabecera.writeUInt16LE(32, entrada + 6)
    cabecera.writeUInt32LE(datos.length, entrada + 8)
    cabecera.writeUInt32LE(posicion, entrada + 12)
    posicion += datos.length
  })
  return Buffer.concat([cabecera, ...imagenes.map(({ datos }) => datos)])
}

/** Los tamaños pequeños van sin comprimir, que es lo que entienden todos los programas de Windows. */
function mapaDeBits({ ancho, alto, pixeles }) {
  const filaMascara = Math.ceil(ancho / 32) * 4
  const datos = Buffer.alloc(40 + ancho * alto * 4 + filaMascara * alto)
  datos.writeUInt32LE(40, 0)
  datos.writeInt32LE(ancho, 4)
  datos.writeInt32LE(alto * 2, 8) // color y máscara
  datos.writeUInt16LE(1, 12)
  datos.writeUInt16LE(32, 14)
  pixeles.forEach((color, i) => {
    const [x, y] = [i % ancho, alto - 1 - Math.floor(i / ancho)] // de abajo arriba
    if (color === undefined) datos[40 + ancho * alto * 4 + y * filaMascara + (x >> 3)] |= 0x80 >> (x & 7)
    else datos.writeUInt32LE(parseInt(`ff${color.slice(1)}`, 16), 40 + (y * ancho + x) * 4)
  })
  return datos
}
