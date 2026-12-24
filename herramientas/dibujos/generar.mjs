// `npm run dibujos`: vuelve a crear las imágenes. Las aprobadas no se sobrescriben: si alguna fuera a cambiar, avisa y
// termina con error. Para cambiar una a propósito, se quita de aprobadas.json hasta que se apruebe la nueva.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { guardar } from './guardar.mjs'
import { ARCHIVOS } from './lista.mjs'

const raiz = resolve(import.meta.dirname, '../..')
const aprobadas = new Set(JSON.parse(readFileSync(resolve(import.meta.dirname, 'aprobadas.json'), 'utf8')))

const cuantas = { igual: 0, guardada: 0, protegida: 0, falta: 0 }
for (const [ruta, dibujar] of Object.entries(ARCHIVOS)) {
  const resultado = guardar(resolve(raiz, ruta), dibujar(), aprobadas.has(ruta))
  cuantas[resultado]++
  if (resultado === 'guardada') console.log(`Nueva o cambiada: ${ruta}`)
  if (resultado === 'protegida') console.error(`NO SE HA TOCADO: ${ruta} está aprobada y su dibujo ha cambiado`)
  if (resultado === 'falta') console.error(`FALTA: ${ruta} está aprobada y no se vuelve a crear sola. Recupérala con: git restore ${ruta}`)
}
console.log(`${cuantas.igual} sin cambios, ${cuantas.guardada} guardadas y ${cuantas.protegida} protegidas`)
if (cuantas.protegida + cuantas.falta > 0) process.exitCode = 1
