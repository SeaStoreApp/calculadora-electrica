// Hace las capturas de la ficha de la Microsoft Store con la app compilada (`npm run build` antes).
// Van a docs/store/capturas/. La Store pide PNG de 1366×768 o más, sin añadidos.
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron } from '@playwright/test'

const DESTINO = 'docs/store/capturas'
const [ancho, alto] = [1920, 1080]
mkdirSync(DESTINO, { recursive: true })

const app = await _electron.launch({ args: ['.', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'capturas-'))}`] })
const pagina = await app.firstWindow()
await pagina.setViewportSize({ width: ancho, height: alto })
await pagina.evaluate('document.fonts.ready.then(() => null)')

const ir = (calculo) => pagina.getByRole('navigation').getByRole('button', { name: calculo }).click()
const escribir = async (datos) => {
  for (const [nombre, texto] of Object.entries(datos)) await pagina.getByRole('textbox', { name: nombre, exact: true }).fill(texto)
}
const guardar = async (nombre) => {
  await pagina.evaluate('document.activeElement.blur()')
  await pagina.mouse.move(0, 0)
  await pagina.waitForTimeout(300)
  await pagina.screenshot({ path: `${DESTINO}/${nombre}.png` })
}

await escribir({ Tensión: '230', Resistencia: '46' })
await guardar('1-ley-de-ohm')

await ir('Monofásica')
await pagina.getByRole('button', { name: 'Ver ejemplo', exact: true }).click()
await guardar('2-monofasica-ejemplo')

await ir('Trifásica')
await escribir({ 'Potencia eléctrica absorbida': '10', 'Tensión entre fases': '400', 'cos φ': '0,9' })
await pagina.getByRole('radiogroup', { name: 'Unidad de la potencia', exact: true }).getByRole('radio', { name: 'kW', exact: true }).check()
await guardar('3-trifasica')

await ir('Consumo y coste')
await escribir({ Potencia: '2000', 'Tiempo encendido': '3', 'Precio del kWh': '0,15' })
await guardar('4-consumo-y-coste')

await ir('Ley de Ohm')
await escribir({ Tensión: '1.500' })
await guardar('5-pregunta-si-hay-duda')

await app.close()
