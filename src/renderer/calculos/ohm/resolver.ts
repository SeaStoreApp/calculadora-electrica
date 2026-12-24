import { calcularIntensidad, calcularResistencia, calcularTension, type Dato, type Numero, type Respuesta, type Resultado, type Unidad } from '../../../motor'
import { revisar, sinEscribir, type Escrito, type Solucion } from '../../componentes'

export type Magnitud = 'intensidad' | 'tension' | 'resistencia'

type Unidades = { [M in Magnitud]: Unidad<M> }

export interface Estado {
  buscada: Magnitud
  /** Se guarda lo de las tres: así, al volver a una forma, sigue ahí lo que se escribió. */
  escritos: Record<Magnitud, Escrito>
  unidades: Unidades
  /** Van aparte: ver un resultado en mA no puede convertir en mA unos amperios ya escritos. */
  unidadesResultado: Unidades
}

const habituales: Unidades = { intensidad: 'A', tension: 'V', resistencia: 'Ω' }

export const alEmpezar: Estado = {
  buscada: 'intensidad',
  escritos: { intensidad: sinEscribir, tension: sinEscribir, resistencia: sinEscribir },
  unidades: habituales,
  unidadesResultado: habituales
}

/** Los dos datos que hacen falta para calcular cada una. */
export const DATOS: Record<Magnitud, [Magnitud, Magnitud]> = {
  intensidad: ['tension', 'resistencia'],
  tension: ['intensidad', 'resistencia'],
  resistencia: ['tension', 'intensidad']
}

export function resolver(estado: Estado): Solucion<Magnitud, Resultado> {
  return revisar(DATOS[estado.buscada], estado.escritos, (valor) => calcular(estado, valor))
}

function calcular({ buscada, unidades, unidadesResultado }: Estado, valor: (magnitud: Magnitud) => Numero): Respuesta<Resultado> {
  const dato = <M extends Magnitud>(magnitud: M): Dato<M> => ({ valor: valor(magnitud), unidad: unidades[magnitud] })
  switch (buscada) {
    case 'intensidad':
      return calcularIntensidad({ tension: dato('tension'), resistencia: dato('resistencia') }, unidadesResultado.intensidad)
    case 'tension':
      return calcularTension({ intensidad: dato('intensidad'), resistencia: dato('resistencia') }, unidadesResultado.tension)
    case 'resistencia':
      return calcularResistencia({ tension: dato('tension'), intensidad: dato('intensidad') }, unidadesResultado.resistencia)
  }
}
