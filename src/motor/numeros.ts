import { Decimal } from 'decimal.js'

export type Numero = Decimal

/** Suma y multiplica sin perder ninguna cifra. Para dividir está `cociente`, porque un tercio no acaba nunca. */
export const Exacto = Decimal.clone({ defaults: true, precision: 1e9, rounding: Decimal.ROUND_HALF_UP })

/**
 * numerador / (√raizDe · denominador), con cifras de sobra para que el redondeo en pantalla sea el del valor exacto.
 *
 * Si los dos números ocupan L cifras escritos enteros, un resultado que no caiga justo en un salto del redondeo
 * se separa de él, en proporción, más de 10^-(8L + 10), también con la raíz. Con más precisión que esa, un
 * resultado que se queda a una pizca nunca se confunde con el salto, por largos que sean los datos.
 */
export function cociente(numerador: Numero, denominador: Numero, raizDe = 1): Numero {
  const cifras = numerador.toFixed().length + denominador.toFixed().length
  const Preciso = Exacto.clone({ precision: 8 * cifras + 100 })
  return new Preciso(numerador).div(new Preciso(raizDe).sqrt().times(denominador))
}

export type Lectura =
  | { tipo: 'vacio' }
  | { tipo: 'invalido' }
  | { tipo: 'ambiguo'; opciones: [Numero, Numero] }
  | { tipo: 'numero'; valor: Numero }

// Un grupo de miles no puede empezar por cero: en «0.500», el punto solo puede ser decimal.
const CON_MILES = /^(?!0+\.)\d{1,3}(\.\d{3})+$/
const SIN_MILES = /^\d+$/

/** Lee lo escrito con la coma como decimal y el punto como miles. Si se puede leer de dos formas, da las dos. */
export function leerNumero(texto: string): Lectura {
  const limpio = texto.trim()
  if (limpio === '') return { tipo: 'vacio' }

  const signo = /^[-−]/.test(limpio) ? '-' : ''
  const cifras = signo ? limpio.slice(1) : limpio
  if (!/\d/.test(cifras)) return { tipo: 'invalido' }

  const crear = (entera: string, decimal = '') => {
    const valor = new Exacto(`${signo}${entera || '0'}.${decimal || '0'}`)
    // Sin esto, «-0» se enseñaría con su signo.
    return valor.isZero() ? new Exacto(0) : valor
  }

  const [entera = '', decimal, ...sobra] = cifras.split(',')
  if (decimal !== undefined) {
    const entendible = entera === '' || SIN_MILES.test(entera) || CON_MILES.test(entera)
    if (sobra.length > 0 || !entendible || !/^\d*$/.test(decimal)) return { tipo: 'invalido' }
    return { tipo: 'numero', valor: crear(entera.replaceAll('.', ''), decimal) }
  }

  const comoMiles = CON_MILES.test(cifras) ? crear(cifras.replaceAll('.', '')) : null
  const conPunto = /^(\d*)(?:\.(\d*))?$/.exec(cifras)
  const comoDecimal = conPunto ? crear(conPunto[1] ?? '', conPunto[2]) : null

  if (comoMiles && comoDecimal) return { tipo: 'ambiguo', opciones: [comoMiles, comoDecimal] }
  const valor = comoMiles ?? comoDecimal
  return valor ? { tipo: 'numero', valor } : { tipo: 'invalido' }
}

/** Todas las cifras, con coma decimal y sin separar los miles: con punto, «1.500» se podría leer de dos formas. */
export function escribirNumero(valor: Numero): string {
  return valor.toFixed().replace('.', ',')
}
