import { chromium, expect, test } from '@playwright/test'
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { manejar } from '../e2e/pantalla'

const CARPETA = 'dist/win-unpacked'
const PROGRAMA = join(CARPETA, 'Calculadora eléctrica.exe')

test('solo lleva la app compilada y su icono', () => {
  expect(readdirSync(join(CARPETA, 'resources'))).toEqual(['app.asar'])
  // Un .asar empieza con la lista de archivos en JSON, y en el byte 12 dice cuánto ocupa.
  const asar = readFileSync(join(CARPETA, 'resources/app.asar'))
  const lista = JSON.parse(asar.toString('utf8', 16, 16 + asar.readUInt32LE(12))) as Carpeta
  expect(Object.keys(lista.files).sort()).toEqual(['out', 'package.json', 'recursos'])
  expect(Object.keys(lista.files['out']?.files ?? {}).sort()).toEqual(['main', 'renderer'])
  expect(Object.keys(lista.files['recursos']?.files ?? {})).toEqual(['icono.ico'])
})
interface Carpeta {
  files: Record<string, Partial<Carpeta>>
}

test('lo que Electron trae para desarrollar está desactivado', () => {
  // Electron guarda sus interruptores dentro del programa, detrás de esta marca: versión, cuántos son y un 0 o un 1 por cada uno.
  const MARCA = 'dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX'
  const programa = readFileSync(PROGRAMA)
  const inicio = programa.indexOf(MARCA) + MARCA.length
  expect(inicio).toBeGreaterThan(MARCA.length)
  const estado = programa.toString('latin1', inicio + 2, inicio + 10)
  expect({
    ejecutarComoNode: estado[0],
    NODE_OPTIONS: estado[2],
    '--inspect': estado[3],
    comprobarQueNoSeHaCambiado: estado[4],
    cargarSoloDelPaquete: estado[5],
    privilegiosDeFile: estado[7]
  }).toEqual({
    ejecutarComoNode: '0',
    NODE_OPTIONS: '0',
    '--inspect': '0',
    comprobarQueNoSeHaCambiado: '1',
    cargarSoloDelPaquete: '1',
    privilegiosDeFile: '0'
  })
})

for (const [nombre, direccion] of [
  ['sin nada', undefined],
  ['con su protocolo y texto añadido', 'seastore-calculadora://potencia/?tension=999&x=<script>#../../']
] as const) {
  test(`se abre ${nombre}, y calcula`, async ({}, info) => {
    // Playwright no puede abrirla él, porque usa `--inspect`. Se abre como lo haría Windows y se mira por el puerto de Chromium.
    const datos = info.outputPath('datos')
    const app = spawn(PROGRAMA, [`--user-data-dir=${datos}`, '--remote-debugging-port=0', ...(direccion ? [direccion] : [])])
    try {
      const puerto = join(datos, 'DevToolsActivePort')
      await expect.poll(() => existsSync(puerto) && readFileSync(puerto, 'utf8').includes('\n')).toBe(true)
      const navegador = await chromium.connectOverCDP(`http://127.0.0.1:${readFileSync(puerto, 'utf8').split('\n')[0]}`)
      const paginas = navegador.contexts().flatMap((contexto) => contexto.pages())
      expect(paginas.map((pagina) => pagina.url())).toEqual(['calculadora://app/'])
      const [pagina] = paginas
      if (!pagina) return

      const { resultado, campo, cifras } = manejar(pagina)
      await expect(resultado()).toHaveText('Escribe la tensión y la resistencia y aquí verás la intensidad.')
      await expect(campo('Tensión')).toHaveValue('')
      await campo('Tensión').fill('230')
      await campo('Resistencia').fill('46')
      await expect(cifras()).toHaveText(['= 5 A'])
      await pagina.screenshot({ path: info.outputPath('paquete.png') })
    } finally {
      app.kill()
    }
  })
}
