import { leerNumero, type Numero } from '../../src/motor'

/** El número escrito en `texto`, para preparar los datos de una prueba. */
export function numero(texto: string): Numero {
  const lectura = leerNumero(texto)
  if (lectura.tipo !== 'numero') throw new Error(`«${texto}» no sirve como dato de prueba: ${lectura.tipo}`)
  return lectura.valor
}
