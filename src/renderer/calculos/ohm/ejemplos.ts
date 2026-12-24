import { escrito } from '../../componentes'
import { alEmpezar, type Estado, type Magnitud } from './resolver'

/** Los datos de cada ejemplo. Lo que cuentan está en los textos, y el resultado lo pone el motor. */
export const ejemplos: Record<Magnitud, Estado> = {
  intensidad: {
    ...alEmpezar,
    buscada: 'intensidad',
    escritos: { ...alEmpezar.escritos, tension: escrito('230'), resistencia: escrito('46') },
    unidades: { ...alEmpezar.unidades, tension: 'V', resistencia: 'Ω' }
  },
  tension: {
    ...alEmpezar,
    buscada: 'tension',
    escritos: { ...alEmpezar.escritos, intensidad: escrito('5'), resistencia: escrito('46') },
    unidades: { ...alEmpezar.unidades, intensidad: 'A', resistencia: 'Ω' }
  },
  resistencia: {
    ...alEmpezar,
    buscada: 'resistencia',
    escritos: { ...alEmpezar.escritos, tension: escrito('230'), intensidad: escrito('5') },
    unidades: { ...alEmpezar.unidades, tension: 'V', intensidad: 'A' }
  }
}
