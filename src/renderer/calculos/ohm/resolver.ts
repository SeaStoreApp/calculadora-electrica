import {
  calcularIntensidad,
  calcularResistencia,
  calcularTension,
  leerNumero,
  type Dato,
  type Numero,
  type Respuesta,
  type Resultado,
  type Unidad
} from '../../../motor'
import { leerCampo, type Situacion } from '../../componentes'

export type Magnitud = 'intensidad' | 'tension' | 'resistencia'

type Unidades = { [M in Magnitud]: Unidad<M> }

export interface Estado {
  buscada: Magnitud
  /** Se guarda lo de las tres: así, al volver a una forma, sigue ahí lo que se escribió. */
  escritos: Record<Magnitud, { texto: string; escribiendo: boolean }>
  unidades: Unidades
  /** Van aparte: ver un resultado en mA no puede convertir en mA unos amperios ya escritos. */
  unidadesResultado: Unidades
}

const vacio = { texto: '', escribiendo: false }
const habituales: Unidades = { intensidad: 'A', tension: 'V', resistencia: 'Ω' }

export const alEmpezar: Estado = {
  buscada: 'intensidad',
  escritos: { intensidad: vacio, tension: vacio, resistencia: vacio },
  unidades: habituales,
  unidadesResultado: habituales
}

/** Los dos datos que hacen falta para calcular cada una. */
export const DATOS: Record<Magnitud, [Magnitud, Magnitud]> = {
  intensidad: ['tension', 'resistencia'],
  tension: ['intensidad', 'resistencia'],
  resistencia: ['tension', 'intensidad']
}

/** Lo que falta para tener resultado. */
export interface Espera {
  tipo: 'escribe' | 'termina' | 'revisa' | 'responde'
  magnitudes: Magnitud[]
}

interface Solucion {
  situaciones: Partial<Record<Magnitud, Situacion>>
  resultado?: Resultado
  espera?: Espera
}

export function resolver(estado: Estado): Solucion {
  const datos = DATOS[estado.buscada]
  const lecturas = datos.map((magnitud) => ({ magnitud, lectura: leerCampo(estado.escritos[magnitud].texto) }))
  const valores = Object.fromEntries(lecturas.flatMap(({ magnitud, lectura }) => (lectura.tipo === 'numero' ? [[magnitud, lectura.valor]] : [])))
  const respuesta = calcular(estado, valores)
  const avisos = respuesta.tipo === 'imposible' ? respuesta.avisos : {}

  const situaciones: Solucion['situaciones'] = {}
  for (const { magnitud, lectura } of lecturas) {
    const aviso = avisos[magnitud]
    const situacion: Situacion = aviso ? { tipo: 'aviso', aviso } : lectura
    const molesta = situacion.tipo === 'aviso' || situacion.tipo === 'pregunta'
    situaciones[magnitud] = molesta && estado.escritos[magnitud].escribiendo ? { tipo: 'escribiendo' } : situacion
  }

  const cuales = (tipo: Situacion['tipo']) => datos.filter((magnitud) => situaciones[magnitud]?.tipo === tipo)
  for (const [tipo, situacion] of ORDEN) {
    const magnitudes = cuales(situacion)
    if (magnitudes.length > 0) return { situaciones, espera: { tipo, magnitudes } }
  }
  return respuesta.tipo === 'resultado' ? { situaciones, resultado: respuesta.resultado } : { situaciones }
}

/** Qué se dice primero si hay varias cosas pendientes. */
const ORDEN: [Espera['tipo'], Situacion['tipo']][] = [
  ['revisa', 'aviso'],
  ['responde', 'pregunta'],
  ['escribe', 'vacio'],
  ['termina', 'escribiendo']
]

/** Ocupa el sitio del dato que falta, para que el motor pueda revisar el otro. Con él nunca se enseña un resultado. */
const RELLENO = 1

function calcular({ buscada, unidades, unidadesResultado }: Estado, valores: Partial<Record<Magnitud, Numero>>): Respuesta<Resultado> {
  const dato = <M extends Magnitud>(magnitud: M): Dato<M> => ({ valor: valores[magnitud] ?? relleno(), unidad: unidades[magnitud] })
  switch (buscada) {
    case 'intensidad':
      return calcularIntensidad({ tension: dato('tension'), resistencia: dato('resistencia') }, unidadesResultado.intensidad)
    case 'tension':
      return calcularTension({ intensidad: dato('intensidad'), resistencia: dato('resistencia') }, unidadesResultado.tension)
    case 'resistencia':
      return calcularResistencia({ tension: dato('tension'), intensidad: dato('intensidad') }, unidadesResultado.resistencia)
  }
}

function relleno(): Numero {
  const lectura = leerNumero(String(RELLENO))
  if (lectura.tipo !== 'numero') throw new Error('El relleno tiene que ser un número')
  return lectura.valor
}
