import { leerNumero, type Aviso, type Numero } from '../../motor'

/** Con más, el motor tardaría en responder y el número no cabría en la pantalla. */
export const CIFRAS_MAXIMAS = 12

export type AvisoCampo = Aviso | 'invalido' | 'largo'

/** Cómo está lo escrito en un campo. */
export type Situacion =
  | { tipo: 'vacio' }
  | { tipo: 'numero'; valor: Numero }
  | { tipo: 'pregunta'; opciones: [Numero, Numero] }
  | { tipo: 'aviso'; aviso: AvisoCampo }
  /** Todavía no vale, pero se está escribiendo: aún no es momento de decirlo. */
  | { tipo: 'escribiendo' }

/** Lo escrito se avisa entero o no se admite: recortarlo sin decirlo cambiaría el número. */
export function leerCampo(texto: string): Situacion {
  if (texto.replace(/\D/g, '').length > CIFRAS_MAXIMAS) return { tipo: 'aviso', aviso: 'largo' }
  const lectura = leerNumero(texto)
  if (lectura.tipo === 'ambiguo') return { tipo: 'pregunta', opciones: lectura.opciones }
  return lectura.tipo === 'invalido' ? { tipo: 'aviso', aviso: 'invalido' } : lectura
}
