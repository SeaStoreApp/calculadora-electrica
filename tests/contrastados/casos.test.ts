import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import {
  calcularConsumo,
  calcularIntensidad,
  calcularMonofasica,
  calcularResistencia,
  calcularTension,
  calcularTrifasica,
  type Dato,
  type Magnitud,
  type Respuesta,
  type Resultado,
  type Unidad
} from '../../src/motor'
import { numero } from '../motor/numero'

// Los casos resueltos a mano por quien lleva el proyecto, leídos tal como los escribió.
// Si uno falla, hay que parar y avisar: no se cambia ni el caso ni el motor para que cuadre.

/** «3,5 kW» */
function dato<M extends Magnitud>(texto = ''): Dato<M> {
  const [valor = '', unidad = ''] = texto.split(' ')
  return { valor: numero(valor), unidad: unidad as Unidad<M> }
}

type Calcular = (datos: string[], unidad: string) => Respuesta<Resultado | { energia: Resultado; coste: Resultado }>

const conPotencia =
  (calcular: typeof calcularMonofasica): Calcular =>
  ([potencia, tension, cosFi = ''], unidad) =>
    calcular({ potencia: dato(potencia), tension: dato(tension), cosFi: numero(cosFi.replace('cos φ ', '')) }, unidad as 'A')

const calculos: Record<string, Calcular> = {
  Intensidad: ([tension, resistencia], unidad) =>
    calcularIntensidad({ tension: dato(tension), resistencia: dato(resistencia) }, unidad as 'A'),
  Tensión: ([intensidad, resistencia], unidad) =>
    calcularTension({ intensidad: dato(intensidad), resistencia: dato(resistencia) }, unidad as 'V'),
  Resistencia: ([tension, intensidad], unidad) =>
    calcularResistencia({ tension: dato(tension), intensidad: dato(intensidad) }, unidad as 'Ω'),
  MONOFÁSICA: conPotencia(calcularMonofasica),
  'TRIFÁSICA (tensión entre fases)': conPotencia(calcularTrifasica),
  'CONSUMO Y COSTE': ([potencia, tiempo, precio], unidad) =>
    calcularConsumo({ potencia: dato(potencia), tiempo: dato(tiempo), precio: dato(precio) }, unidad as 'kWh')
}

interface Caso {
  linea: string
  calculo: string
  datos: string[]
  resultados: string[]
}

const casos: Caso[] = []
let grupo = ''
for (const linea of readFileSync(resolve(import.meta.dirname, 'casos.txt'), 'utf8').split(/\r?\n/)) {
  // «2. Intensidad: 230 V, 1 kΩ → 0,23 A». Fuera de Ohm, el cálculo lo dice el título del grupo.
  const [, forma, datos, resultados] = /^\d+\. (?:(\p{L}+): )?(.+) → (.+)$/u.exec(linea) ?? []
  if (datos && resultados) casos.push({ linea, calculo: forma ?? grupo, datos: datos.split(', '), resultados: resultados.split(' y ') })
  else if (linea) grupo = linea
}

const decimales = (cifras: string) => cifras.split(',')[1]?.length ?? 0

/**
 * Tiene que salir lo mismo que en pantalla. Si a mano se dieron más decimales de los que enseña la app,
 * el resultado sin redondear se compara con todos ellos, que es más exigente.
 */
function comoAMano({ valor, unidad, mostrado }: Resultado, aMano: string): string {
  const cuantos = decimales(aMano.split(' ')[0] ?? '')
  const cifras = cuantos > decimales(mostrado.numero) ? valor.toFixed(cuantos).replace('.', ',') : mostrado.numero
  return `${cifras} ${unidad}`
}

it('están los 12 casos', () => {
  expect(casos).toHaveLength(12)
})

it.each(casos)('$linea', ({ calculo, datos, resultados }) => {
  const calcular = calculos[calculo]
  if (!calcular) throw new Error(`Cálculo desconocido: ${calculo}`)
  const respuesta = calcular(datos, resultados[0]?.split(' ')[1] ?? '')
  if (respuesta.tipo !== 'resultado') throw new Error(`Sin resultado: ${JSON.stringify(respuesta.avisos)}`)

  const partes = 'energia' in respuesta.resultado ? [respuesta.resultado.energia, respuesta.resultado.coste] : [respuesta.resultado]
  expect(partes.map((parte, i) => comoAMano(parte, resultados[i] ?? ''))).toEqual(resultados)
})
