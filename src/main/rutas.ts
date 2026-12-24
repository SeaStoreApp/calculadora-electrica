import { isAbsolute, relative, resolve } from 'node:path'

export const ESQUEMA = 'calculadora'
export const PAGINA_INICIAL = `${ESQUEMA}://app/`

/** Archivo que corresponde a una dirección de la app, o null si no es de la app o sale de `carpeta`. */
export function resolverArchivo(carpeta: string, direccion: string): string | null {
  if (!esPaginaPropia(direccion, PAGINA_INICIAL)) return null

  let ruta: string
  try {
    ruta = decodeURIComponent(new URL(direccion).pathname)
  } catch {
    return null
  }

  const archivo = resolve(carpeta, `.${ruta === '/' ? '/index.html' : ruta}`)
  const relativa = relative(carpeta, archivo)
  if (relativa === '' || relativa.startsWith('..') || isAbsolute(relativa)) return null
  return archivo
}

/**
 * Compara protocolo y host en vez de `origin`: para los esquemas propios Node devuelve
 * siempre el origen "null", y dos esquemas distintos parecerían el mismo sitio.
 */
export function esPaginaPropia(direccion: string, inicio: string): boolean {
  if (!URL.canParse(direccion)) return false
  const destino = new URL(direccion)
  const propia = new URL(inicio)
  return destino.protocol === propia.protocol && destino.host === propia.host
}
