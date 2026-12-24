import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { abrirApp } from './abrir'

let app: ElectronApplication
let pagina: Page

test.beforeAll(async ({}, info) => {
  ;({ app, pagina } = await abrirApp(info))
  await pagina.waitForLoadState()
})

test.afterAll(async () => {
  await app?.close()
})

test('abre una sola ventana visible con el nombre de la app', async () => {
  await expect(pagina.getByRole('heading', { name: 'Calculadora eléctrica' })).toBeVisible()
  await expect
    .poll(() =>
      app.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows().map((v) => ({ titulo: v.getTitle(), visible: v.isVisible() }))
      )
    )
    .toEqual([{ titulo: 'Calculadora eléctrica', visible: true }])
  expect(pagina.url()).toBe('calculadora://app/')
})

test('la página está aislada y no tiene acceso a Node', async () => {
  const aisladas = await app.evaluate(({ app }) =>
    app.getAppMetrics().filter((proceso) => proceso.type === 'Tab').map((proceso) => proceso.sandboxed)
  )
  expect(aisladas).toEqual([true])

  const tipos = await pagina.evaluate(() => {
    const global = globalThis as Record<string, unknown>
    return [typeof global['require'], typeof global['process'], typeof global['module']]
  })
  expect(tipos).toEqual(['undefined', 'undefined', 'undefined'])
})

test('la CSP bloquea código en línea y conexiones externas', async () => {
  const bloqueos = await pagina.evaluate(async () => {
    const directivas: string[] = []
    document.addEventListener('securitypolicyviolation', (e) => directivas.push(e.effectiveDirective))
    const script = document.createElement('script')
    script.textContent = 'globalThis.colado = true'
    document.head.append(script)
    await fetch('https://example.com').catch(() => undefined)
    await new Promise((listo) => setTimeout(listo, 100))
    return { directivas, colado: 'colado' in globalThis }
  })
  expect(bloqueos.colado).toBe(false)
  expect(bloqueos.directivas).toEqual(['script-src-elem', 'connect-src'])
})

test('no se puede salir de la app ni abrir otras ventanas', async () => {
  const ventanaNueva = await pagina.evaluate(() => window.open('https://example.com'))
  expect(ventanaNueva).toBeNull()

  await pagina.evaluate(() => {
    location.href = 'https://example.com'
  })
  await pagina.waitForTimeout(500)
  // Se pregunta a Electron y no a `pagina`: Playwright se queda esperando la navegación bloqueada.
  const ventanas = await app.evaluate(({ BrowserWindow }) =>
    Promise.all(
      BrowserWindow.getAllWindows().map(async ({ webContents }) => ({
        url: webContents.getURL(),
        titular: (await webContents.executeJavaScript("document.querySelector('h1')?.textContent")) as unknown
      }))
    )
  )
  expect(ventanas).toEqual([{ url: 'calculadora://app/', titular: 'Calculadora eléctrica' }])
})

test('el protocolo no entrega archivos de fuera de la app', async () => {
  const estados = await app.evaluate(async ({ session }) => {
    // La sesión de la ventana, que es la única que conoce el protocolo.
    const pedir = async (url: string) => (await session.fromPartition('calculadora').fetch(url)).status
    return [
      await pedir('calculadora://app/'),
      await pedir('calculadora://app/..%2f..%2fpackage.json'),
      await pedir('calculadora://app/no-existe.js')
    ]
  })
  expect(estados).toEqual([200, 400, 404])
})
