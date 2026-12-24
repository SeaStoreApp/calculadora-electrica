import { escrito } from '../../componentes'
import { alEmpezar, type Estado, type Sistema } from './resolver'

/** Los datos de cada ejemplo. Lo que cuentan está en los textos, y el resultado lo pone el motor. */
export const ejemplos: Record<Sistema, Estado> = {
  monofasica: {
    ...alEmpezar,
    escritos: { potencia: escrito('2300'), tension: escrito('230'), cosFi: escrito('1') },
    unidades: { potencia: 'W', tension: 'V' }
  },
  trifasica: {
    ...alEmpezar,
    escritos: { potencia: escrito('10'), tension: escrito('400'), cosFi: escrito('0,9') },
    unidades: { potencia: 'kW', tension: 'V' }
  }
}
