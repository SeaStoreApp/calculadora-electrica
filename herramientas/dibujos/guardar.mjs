// Guarda los dibujos sin pisar los aprobados.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { leerPng } from './lienzo.mjs'

// Los cuatro primeros bytes de cada formato
const [FIRMA_PNG, FIRMA_ICO] = [0x89504e47, 0x00000100]

/** Las imágenes que lleva dentro un .ico. */
const imagenesDe = (ico) =>
  Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const [largo, inicio] = [ico.readUInt32LE(14 + 16 * i), ico.readUInt32LE(18 + 16 * i)]
    return ico.subarray(inicio, inicio + largo)
  })

/** Compara el dibujo y no el archivo: otra versión de Node puede comprimirlo distinto, y Git cambia los saltos de línea. */
export function iguales(a, b) {
  if (a.equals(b)) return true
  if (a.readUInt32BE(0) === FIRMA_PNG && b.readUInt32BE(0) === FIRMA_PNG) {
    const [uno, otro] = [leerPng(a), leerPng(b)]
    return uno.ancho === otro.ancho && uno.alto === otro.alto && uno.pixeles.every((color, i) => color === otro.pixeles[i])
  }
  if (a.readUInt32BE(0) === FIRMA_ICO && b.readUInt32BE(0) === FIRMA_ICO) {
    const [unas, otras] = [imagenesDe(a), imagenesDe(b)]
    return unas.length === otras.length && unas.every((una, i) => iguales(una, otras[i]))
  }
  const texto = (datos) => datos.toString('latin1').replaceAll('\r\n', '\n')
  return texto(a) === texto(b)
}

/** Escribe el archivo si ha cambiado, salvo que esté aprobado. Uno aprobado que falte tampoco se vuelve a crear: podría no ser el mismo. */
export function guardar(ruta, contenido, aprobada) {
  if (existsSync(ruta)) {
    if (iguales(readFileSync(ruta), contenido)) return 'igual'
    if (aprobada) return 'protegida'
  } else if (aprobada) return 'falta'
  mkdirSync(dirname(ruta), { recursive: true })
  writeFileSync(ruta, contenido)
  return 'guardada'
}
