import { leerNumero, type Numero, type Respuesta, type Resultado } from '../../motor'
import { rellenar, textos } from '../textos'
import { leerCampo, type Situacion } from './lectura'

export interface Escrito {
  texto: string
  escribiendo: boolean
}

/** Un número ya terminado de escribir. */
export const escrito = (texto: string): Escrito => ({ texto, escribiendo: false })

export const sinEscribir = escrito('')

/** Lo que falta para tener resultado. */
export interface Espera<D extends string> {
  tipo: 'escribe' | 'termina' | 'revisa' | 'responde'
  magnitudes: D[]
}

export interface Solucion<D extends string, R> {
  situaciones: Partial<Record<D, Situacion>>
  resultado?: R
  espera?: Espera<D>
}

/** Lee los datos escritos y calcula con ellos. O hay resultado o se dice qué falta: nunca las dos cosas. */
export function revisar<D extends string, R>(
  datos: readonly D[],
  escritos: Record<D, Escrito>,
  calcular: (valor: (dato: D) => Numero) => Respuesta<R>
): Solucion<D, R> {
  const lecturas = datos.map((magnitud) => ({ magnitud, lectura: leerCampo(escritos[magnitud].texto) }))
  const respuesta = calcular((dato) => {
    const lectura = lecturas.find(({ magnitud }) => magnitud === dato)?.lectura
    return lectura?.tipo === 'numero' ? lectura.valor : relleno()
  })
  const avisos = respuesta.tipo === 'imposible' ? respuesta.avisos : {}

  const situaciones: Partial<Record<D, Situacion>> = {}
  for (const { magnitud, lectura } of lecturas) {
    const aviso = avisos[magnitud]
    const situacion: Situacion = aviso ? { tipo: 'aviso', aviso } : lectura
    const molesta = situacion.tipo === 'aviso' || situacion.tipo === 'pregunta'
    situaciones[magnitud] = molesta && escritos[magnitud].escribiendo ? { tipo: 'escribiendo' } : situacion
  }

  const cuales = (tipo: Situacion['tipo']) => datos.filter((magnitud) => situaciones[magnitud]?.tipo === tipo)
  for (const [tipo, situacion] of ORDEN) {
    const magnitudes = cuales(situacion)
    if (magnitudes.length > 0) return { situaciones, espera: { tipo, magnitudes } }
  }
  return respuesta.tipo === 'resultado' ? { situaciones, resultado: respuesta.resultado } : { situaciones }
}

/** Qué se dice primero si hay varias cosas pendientes. */
const ORDEN: [Espera<string>['tipo'], Situacion['tipo']][] = [
  ['revisa', 'aviso'],
  ['responde', 'pregunta'],
  ['escribe', 'vacio'],
  ['termina', 'escribiendo']
]

/** Ocupa el sitio del dato que falta, para que el motor pueda revisar los otros. Con él nunca se enseña un resultado. */
const RELLENO = 1

function relleno(): Numero {
  const lectura = leerNumero(String(RELLENO))
  if (lectura.tipo !== 'numero') throw new Error('El relleno tiene que ser un número')
  return lectura.valor
}

/** «16,04 A», para ponerlo dentro de una frase. Si no es exacto, lleva delante su signo. */
export const decirResultado = ({ mostrado: { signo, numero }, unidad }: Resultado) => `${signo === '=' ? '' : `${signo} `}${numero} ${unidad}`

/** «Escribe la tensión y la resistencia y aquí verás la intensidad.» */
export function decirEspera<D extends string>(
  espera: Espera<D> | undefined,
  nombres: Record<D, { conArticulo: string }>,
  buscada: string
): string {
  if (!espera) return ''
  return rellenar(textos.espera[espera.tipo], { datos: enumerar(espera.magnitudes.map((dato) => nombres[dato].conArticulo)), buscada })
}

/** «la potencia, el tiempo y el precio» */
function enumerar(nombres: string[]): string {
  const otro = nombres.at(-1) ?? ''
  return nombres.length < 2 ? otro : rellenar(textos.espera.y, { uno: nombres.slice(0, -1).join(', '), otro })
}
