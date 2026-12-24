import { escrito } from '../../componentes'
import { alEmpezar, type Estado } from './resolver'

/** Los datos del ejemplo. Lo que cuenta está en los textos, y el resultado lo pone el motor. */
export const ejemplo: Estado = {
  ...alEmpezar,
  escritos: { potencia: escrito('2000'), tiempo: escrito('3'), precio: escrito('0,15') },
  unidades: { potencia: 'W', tiempo: 'h', precio: '€/kWh' }
}
