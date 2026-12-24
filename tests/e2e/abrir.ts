import { _electron, type TestInfo } from '@playwright/test'

/** Abre la app compilada. En `fallos` se apunta lo que no cargue, choque con la CSP o dé error en la página. */
export async function abrirApp(info: TestInfo, entorno: NodeJS.ProcessEnv = {}, opciones: string[] = []) {
  const app = await _electron.launch({
    // Carpeta de datos propia: las pruebas nunca tocan los datos reales de SeaStore.
    args: ['.', `--user-data-dir=${info.outputPath('datos')}`, ...opciones],
    env: { ...process.env, ...entorno } as Record<string, string>
  })
  const fallos: string[] = []
  app.on('window', (ventana) => {
    ventana.on('console', (mensaje) => mensaje.type() === 'error' && fallos.push(mensaje.text()))
    ventana.on('pageerror', (error) => fallos.push(String(error)))
  })
  return { app, pagina: await app.firstWindow(), fallos }
}
