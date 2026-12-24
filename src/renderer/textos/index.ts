import es from './es.json'

export const textos = es

/** Pone los valores en los huecos de un texto: `{dato}`. */
export function rellenar(texto: string, valores: Record<string, string>): string {
  return texto.replace(/\{(\w+)\}/g, (hueco, nombre: string) => valores[nombre] ?? hueco)
}
