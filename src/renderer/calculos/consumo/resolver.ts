import { calcularConsumo, type Resultado, type Unidad } from '../../../motor'
import { revisar, sinEscribir, type Escrito, type Solucion } from '../../componentes'

export const DATOS = ['potencia', 'tiempo', 'precio'] as const
export type DatoConsumo = (typeof DATOS)[number]

export interface Estado {
  escritos: Record<DatoConsumo, Escrito>
  unidades: { [M in DatoConsumo]: Unidad<M> }
  unidadResultado: Unidad<'energia'>
}

export const alEmpezar: Estado = {
  escritos: { potencia: sinEscribir, tiempo: sinEscribir, precio: sinEscribir },
  unidades: { potencia: 'W', tiempo: 'h', precio: '€/kWh' },
  unidadResultado: 'kWh'
}

export function resolver({ escritos, unidades, unidadResultado }: Estado): Solucion<DatoConsumo, { energia: Resultado; coste: Resultado }> {
  return revisar(DATOS, escritos, (valor) =>
    calcularConsumo(
      {
        potencia: { valor: valor('potencia'), unidad: unidades.potencia },
        tiempo: { valor: valor('tiempo'), unidad: unidades.tiempo },
        precio: { valor: valor('precio'), unidad: unidades.precio }
      },
      unidadResultado
    )
  )
}
