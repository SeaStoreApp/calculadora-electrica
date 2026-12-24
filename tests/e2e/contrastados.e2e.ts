import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { abrirApp } from './abrir'
import { manejar } from './pantalla'

// Los casos resueltos a mano, escritos en la pantalla como lo haría una persona y leídos de ella.
// Si uno falla, hay que parar y avisar: no se cambia ni el caso ni la app para que cuadre.

/** Qué se elige en el menú, en qué campos va cada dato y cómo se llama en cada uno la elección de unidad. */
const POTENCIA = ['Potencia eléctrica absorbida', 'Unidad de la potencia']
const PANTALLAS: Record<string, { menu: string; forma?: string; campos: string[][]; ver: string }> = {
  Intensidad: { menu: 'Ley de Ohm', forma: 'Intensidad', campos: [['Tensión', 'Unidad de la tensión'], ['Resistencia', 'Unidad de la resistencia']], ver: 'Ver el resultado en' },
  Tensión: { menu: 'Ley de Ohm', forma: 'Tensión', campos: [['Intensidad', 'Unidad de la intensidad'], ['Resistencia', 'Unidad de la resistencia']], ver: 'Ver el resultado en' },
  Resistencia: { menu: 'Ley de Ohm', forma: 'Resistencia', campos: [['Tensión', 'Unidad de la tensión'], ['Intensidad', 'Unidad de la intensidad']], ver: 'Ver el resultado en' },
  MONOFÁSICA: { menu: 'Monofásica', campos: [POTENCIA, ['Tensión', 'Unidad de la tensión'], ['cos φ']], ver: 'Ver el resultado en' },
  'TRIFÁSICA (tensión entre fases)': { menu: 'Trifásica', campos: [POTENCIA, ['Tensión entre fases', 'Unidad de la tensión entre fases'], ['cos φ']], ver: 'Ver el resultado en' },
  'CONSUMO Y COSTE': { menu: 'Consumo y coste', campos: [['Potencia', 'Unidad de la potencia'], ['Tiempo encendido', 'Unidad del tiempo'], ['Precio del kWh']], ver: 'Ver la energía en' }
}

const casos: { linea: string; calculo: string; datos: string[]; resultados: string[] }[] = []
let grupo = ''
for (const linea of readFileSync(resolve(import.meta.dirname, '../contrastados/casos.txt'), 'utf8').split(/\r?\n/)) {
  const [, forma, datos, resultados] = /^\d+\. (?:(\p{L}+): )?(.+) → (.+)$/u.exec(linea) ?? []
  if (datos && resultados) casos.push({ linea, calculo: forma ?? grupo, datos: datos.split(', '), resultados: resultados.split(' y ') })
  else if (linea) grupo = linea
}

/**
 * Lo hecho a mano, con los decimales que enseña la pantalla. Solo cambia en los casos 5 y 9, que llevan más; con
 * todos ellos se comparan en tests/contrastados/. Se redondea aquí, sin usar el motor.
 */
function enPantalla(aMano: string): string {
  const [cifras = '', unidad = ''] = aMano.split(' ')
  const valor = Number(cifras.replace(',', '.'))
  const redondeado = unidad === '€' ? valor.toFixed(2) : String(Number(valor < 1 ? valor.toPrecision(3) : valor.toFixed(2)))
  return `${redondeado.replace('.', ',')} ${unidad}`
}

let app: ElectronApplication
let pagina: Page

test.beforeAll(async ({}, info) => {
  ;({ app, pagina } = await abrirApp(info))
})

test.afterAll(async () => {
  await app?.close()
})

test('están los 12 casos', () => {
  expect(casos).toHaveLength(12)
})

for (const { linea, calculo, datos, resultados } of casos)
  test(linea, async () => {
    const pantalla = PANTALLAS[calculo]
    if (!pantalla) throw new Error(`Cálculo desconocido: ${calculo}`)
    const { ir, campo, unidad, cifras } = manejar(pagina)
    await pagina.evaluate(() => location.reload())
    await ir(pantalla.menu)
    if (pantalla.forma) await pagina.getByRole('radio', { name: new RegExp(`^${pantalla.forma}`) }).check()

    expect(datos).toHaveLength(pantalla.campos.length)
    for (const [i, [nombre = '', grupoUnidad]] of pantalla.campos.entries()) {
      const [valor = '', cual = ''] = (datos[i] ?? '').replace('cos φ ', '').split(' ')
      await campo(nombre).fill(valor)
      if (grupoUnidad) await unidad(grupoUnidad, cual)
    }
    await unidad(pantalla.ver, resultados[0]?.split(' ')[1] ?? '')

    await expect(cifras()).toHaveCount(resultados.length)
    const leidas = (await cifras().allTextContents()).map((frase) => frase.replace(/^[=≈] /, ''))
    expect(leidas).toEqual(resultados.map(enPantalla))
  })
