// Es .mjs porque prueba el código de los dibujos, que no lleva tipos.
import { Buffer } from 'node:buffer'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { deflateSync, inflateSync } from 'node:zlib'
import { expect, it } from 'vitest'
import aprobadas from '../herramientas/dibujos/aprobadas.json'
import { guardar, iguales } from '../herramientas/dibujos/guardar.mjs'
import { leerPng, Lienzo } from '../herramientas/dibujos/lienzo.mjs'
import { ARCHIVOS } from '../herramientas/dibujos/lista.mjs'

const CARPETA = 'src/renderer/componentes/imagenes'
/** El icono aprobado viene de SeaStore: aquí no se dibuja, solo se usa. */
const ICONO = `${CARPETA}/icono.png`

/** Los del paquete de Windows. */
const PAQUETE = 'recursos/appx'
const PNG = Object.keys(ARCHIVOS).filter((ruta) => ruta.endsWith('.png'))

const MEDIDAS = [
  [/^ficha-store\.png$/, 300, 300],
  [/^menu-(ohm|monofasica|trifasica|consumo)\.png$/, 16, 16],
  [/^menu-fondo\.png$/, 120, 190],
  [/^parada(-encendida)?\.png$/, 24, 24]
]

it.each(PNG)('%s tiene su tamaño y es pixel art', (ruta) => {
  const { ancho, alto, pixeles } = leerPng(readFileSync(ruta))
  const medida = MEDIDAS.find(([patron]) => patron.test(basename(ruta)))
  if (medida) expect([ancho, alto]).toEqual(medida.slice(1))
  // Cada píxel es opaco o transparente del todo
  expect([...new Set(pixeles)].filter((color) => ![0, 255].includes(color & 255))).toEqual([])
})

it('no sobra ninguna imagen ni hay nombres equivocados', () => {
  const hay = [CARPETA, PAQUETE].flatMap((carpeta) => readdirSync(carpeta).map((nombre) => `${carpeta}/${nombre}`))
  const debe = [...PNG.filter((ruta) => !ruta.startsWith('recursos/ficha')), ICONO]
  expect(hay.sort()).toEqual(debe.sort())
})

// Windows elige la imagen por el nombre: si el tamaño no es el que dice, la estira y sale borrosa.
it.each(PNG.filter((ruta) => ruta.startsWith(PAQUETE)))('%s mide lo que dice su nombre', (ruta) => {
  const [, nombre, tipo, numero] = /([^/]+)\.(targetsize|scale)-(\d+)/.exec(ruta)
  const [ancho, alto] = { StoreLogo: [50, 50], Square44x44Logo: [44, 44], Square150x150Logo: [150, 150], Wide310x150Logo: [310, 150] }[nombre]
  const medida = (lado) => (tipo === 'targetsize' ? Number(numero) : Math.round((lado * numero) / 100))
  const png = leerPng(readFileSync(ruta))
  expect([png.ancho, png.alto]).toEqual([medida(ancho), medida(alto)])
})

it('el icono de Windows lleva los tamaños dibujados y el de 256', () => {
  const datos = readFileSync('recursos/icono.ico')
  const lados = Array.from({ length: datos.readUInt16LE(4) }, (_, i) => datos[6 + 16 * i] || 256)
  expect(lados).toEqual([16, 24, 32, 48, 64, 256])
  expect(iguales(datos, ARCHIVOS['recursos/icono.ico']())).toBe(true)
})

it('el icono de la app es el aprobado', () => {
  expect(iguales(readFileSync(ICONO), readFileSync('recursos/icono.png'))).toBe(true)
})

// Si falla, se ha cambiado algo que comparten varios dibujos, o la imagen a mano. Las aprobadas no se tocan sin preguntar.
it.each(aprobadas)('%s sigue como se aprobó', (ruta) => {
  expect(iguales(readFileSync(ruta), ARCHIVOS[ruta]())).toBe(true)
})

it('cambiar la compresión no cuenta como otro dibujo, y un solo píxel sí', () => {
  const l = new Lienzo(4, 4, '#000000')
  const png = l.png()
  const datos = deflateSync(inflateSync(png.subarray(41, 41 + png.readUInt32BE(33))), { level: 0 })
  const largo = Buffer.alloc(4)
  largo.writeUInt32BE(datos.length)
  const otraCompresion = Buffer.concat([png.subarray(0, 33), largo, Buffer.from('IDAT'), datos])
  expect(iguales(png, otraCompresion)).toBe(true)
  l.punto(3, 3, '#000001')
  expect(iguales(png, l.png())).toBe(false)
})

it('una imagen aprobada no se sobrescribe ni se vuelve a crear, y las demás sí', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'dibujos-'))
  try {
    const ruta = join(carpeta, 'nueva', 'prueba.png')
    const [una, otra] = ['#000000', '#ffffff'].map((color) => new Lienzo(2, 2, color).png())
    expect(guardar(ruta, una, true)).toBe('falta')
    expect(existsSync(ruta)).toBe(false)
    expect(guardar(ruta, una, false)).toBe('guardada')
    expect(guardar(ruta, una, true)).toBe('igual')
    expect(guardar(ruta, otra, true)).toBe('protegida')
    expect(readFileSync(ruta).equals(una)).toBe(true)
    expect(guardar(ruta, otra, false)).toBe('guardada')
    expect(readFileSync(ruta).equals(otra)).toBe(true)
  } finally {
    rmSync(carpeta, { recursive: true })
  }
})
