import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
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

test('abre una sola ventana visible con el nombre SeaStore', async () => {
  await expect(pagina.getByRole('heading', { name: 'SeaStore' })).toBeVisible()
  await expect
    .poll(() =>
      app.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows().map((v) => ({ titulo: v.getTitle(), visible: v.isVisible() }))
      )
    )
    .toEqual([{ titulo: 'SeaStore', visible: true }])
  expect(pagina.url()).toBe('seastore://app/')
})

test('la ventana lleva el icono de SeaStore y no el de Electron', async () => {
  // Windows usa el de 16 en la ventana y el de 32 en la barra de tareas y en Alt+Tab.
  const ventana = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.getNativeWindowHandle().readUInt32LE())
  const leer = `
    Add-Type -AssemblyName System.Drawing
    $api = Add-Type -PassThru -Name Api -Namespace Win '[DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);'
    foreach ($grande in 0, 1) {
      $icono = [Drawing.Icon]::FromHandle($api::SendMessage([IntPtr]${ventana}, 0x7F, [IntPtr]$grande, [IntPtr]::Zero)).ToBitmap()
      $lado = $icono.Width
      $dibujo = (New-Object Drawing.Icon((Resolve-Path 'recursos/icono.ico').Path, $lado, $lado)).ToBitmap()
      $distintos = 0
      foreach ($x in 0..($lado - 1)) { foreach ($y in 0..($lado - 1)) { if ($icono.GetPixel($x, $y) -ne $dibujo.GetPixel($x, $y)) { $distintos++ } } }
      "$($dibujo.Width -eq $lado) $distintos"
    }`
  const { stdout } = await promisify(execFile)('powershell', ['-NoProfile', '-Command', leer])
  expect(stdout.trim().split(/\r?\n/)).toEqual(['True 0', 'True 0'])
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
  expect(ventanas).toEqual([{ url: 'seastore://app/', titular: 'SeaStore' }])
})

test('el protocolo no entrega archivos de fuera de la app', async () => {
  const estados = await app.evaluate(async ({ net }) => {
    const pedir = async (url: string) => (await net.fetch(url)).status
    return [
      await pedir('seastore://app/'),
      await pedir('seastore://app/..%2f..%2fpackage.json'),
      await pedir('seastore://app/no-existe.js')
    ]
  })
  expect(estados).toEqual([200, 400, 404])
})
