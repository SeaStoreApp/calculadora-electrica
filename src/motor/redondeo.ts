import { escribirNumero, type Numero } from './numeros'

/** Un número listo para la pantalla: «=» si es exacto, «≈» si está redondeado y «<» si es menos que `numero`. */
export interface Mostrado {
  signo: '=' | '≈' | '<'
  numero: string
}

/** Desde 1, hasta 2 decimales. Por debajo, tres cifras significativas. Siempre sin ceros sobrantes. */
export function mostrar(valor: Numero): Mostrado {
  const redondeado = valor.lt(1) ? valor.toSignificantDigits(3) : valor.toDecimalPlaces(2)
  return { signo: redondeado.eq(valor) ? '=' : '≈', numero: escribirNumero(redondeado) }
}

/** El dinero lleva siempre 2 decimales, y lo que no llega a un céntimo no aparece como 0. */
export function mostrarDinero(valor: Numero): Mostrado {
  if (valor.gt(0) && valor.lt('0.01')) return { signo: '<', numero: '0,01' }
  const redondeado = valor.toDecimalPlaces(2)
  return { signo: redondeado.eq(valor) ? '=' : '≈', numero: redondeado.toFixed(2).replace('.', ',') }
}
