import { calcularMonofasica, calcularTrifasica, type Resultado, type Unidad } from '../../../motor'
import { revisar, sinEscribir, type Escrito, type Solucion } from '../../componentes'

export type Sistema = 'monofasica' | 'trifasica'

export const DATOS = ['potencia', 'tension', 'cosFi'] as const
export type DatoPotencia = (typeof DATOS)[number]

export interface Estado {
  escritos: Record<DatoPotencia, Escrito>
  unidades: { potencia: Unidad<'potencia'>; tension: Unidad<'tension'> }
  unidadResultado: Unidad<'intensidad'>
}

export const alEmpezar: Estado = {
  escritos: { potencia: sinEscribir, tension: sinEscribir, cosFi: sinEscribir },
  unidades: { potencia: 'W', tension: 'V' },
  unidadResultado: 'A'
}

export function resolver(sistema: Sistema, { escritos, unidades, unidadResultado }: Estado): Solucion<DatoPotencia, Resultado> {
  const calcular = sistema === 'monofasica' ? calcularMonofasica : calcularTrifasica
  return revisar(DATOS, escritos, (valor) =>
    calcular(
      {
        potencia: { valor: valor('potencia'), unidad: unidades.potencia },
        tension: { valor: valor('tension'), unidad: unidades.tension },
        cosFi: valor('cosFi')
      },
      unidadResultado
    )
  )
}
