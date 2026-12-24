import { net, protocol, type Session } from 'electron'
import { pathToFileURL } from 'node:url'
import { ESQUEMA, resolverArchivo } from './rutas'

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'"
].join('; ')

/** Electron exige llamarla una sola vez y antes de que la app esté lista. */
export function registrarEsquema(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: ESQUEMA, privileges: { standard: true, secure: true, supportFetchAPI: true } }
  ])
}

export function servirPaginas(sesion: Session, carpeta: string): void {
  sesion.protocol.handle(ESQUEMA, async ({ url }) => {
    const archivo = resolverArchivo(carpeta, url)
    if (archivo === null) return new Response(null, { status: 400 })

    try {
      const respuesta = await net.fetch(pathToFileURL(archivo).toString())
      const headers = new Headers(respuesta.headers)
      headers.set('Content-Security-Policy', CSP)
      headers.set('X-Content-Type-Options', 'nosniff')
      return new Response(respuesta.body, { status: respuesta.status, headers })
    } catch {
      return new Response(null, { status: 404 })
    }
  })
}
