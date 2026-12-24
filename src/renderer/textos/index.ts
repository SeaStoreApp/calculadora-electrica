import es from './es.json'

export const textos = es

/** Pone los valores en los huecos de un texto: `{dato}`. «de el» se junta en «del». */
export function rellenar(texto: string, valores: Record<string, string>): string {
  return texto.replace(/\{(\w+)\}/g, (hueco, nombre: string) => valores[nombre] ?? hueco).replace(/\bde el\b/g, 'del')
}
