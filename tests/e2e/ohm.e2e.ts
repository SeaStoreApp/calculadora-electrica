import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { abrirApp } from './abrir'

let app: ElectronApplication
let pagina: Page
let fallos: string[]

test.beforeAll(async ({}, info) => {
  ;({ app, pagina, fallos } = await abrirApp(info))
})

test.beforeEach(async () => {
  await pagina.evaluate(() => location.reload())
  await expect(resultado()).toHaveText('Escribe la tensión y la resistencia y aquí verás la intensidad.')
})

test.afterAll(async () => {
  await app?.close()
})

const resultado = () => pagina.getByRole('status')
/** El resultado tal como lo lee un lector de pantalla, que es la frase entera. */
const cifra = () => resultado().locator('p > span').first()
const campo = (nombre: string) => pagina.getByRole('textbox', { name: nombre, exact: true })
const buscar = (nombre: string) => pagina.getByRole('radio', { name: new RegExp(`^${nombre}`) }).check()
const unidad = (grupo: string, cual: string) =>
  pagina.getByRole('radiogroup', { name: grupo }).getByRole('radio', { name: cual, exact: true }).check()

async function escribir(datos: Record<string, string>) {
  for (const [nombre, texto] of Object.entries(datos)) await campo(nombre).fill(texto)
}

test('con 230 V, 46 Ω y 5 A, dos cualesquiera dan la tercera, con la fórmula y los números', async () => {
  const formas = [
    ['Intensidad', { Tensión: '230', Resistencia: '46' }, '= 5 A', ['I = V / R', 'I = 230 V / 46 Ω', 'I = 5 A']],
    ['Tensión', { Intensidad: '5', Resistencia: '46' }, '= 230 V', ['V = I · R', 'V = 5 A · 46 Ω', 'V = 230 V']],
    ['Resistencia', { Tensión: '230', Intensidad: '5' }, '= 46 Ω', ['R = V / I', 'R = 230 V / 5 A', 'R = 46 Ω']]
  ] as const
  for (const [buscada, datos, sale, pasos] of formas) {
    await buscar(buscada)
    await expect(pagina.getByRole('textbox')).toHaveCount(2)
    await expect(campo(buscada)).toHaveCount(0)
    await escribir(datos)
    await expect(cifra()).toHaveText(sale)
    for (const paso of pasos) await expect(pagina.getByText(paso, { exact: true })).toBeVisible()
  }
})

test('al cambiar lo que se busca, lo escrito sigue ahí', async () => {
  await escribir({ Tensión: '230', Resistencia: '46' })
  await buscar('Tensión')
  await expect(campo('Resistencia')).toHaveValue('46')
  await expect(campo('Intensidad')).toHaveValue('')
  await expect(resultado()).toHaveText('Escribe la intensidad y aquí verás la tensión.')
  await buscar('Intensidad')
  await expect(campo('Tensión')).toHaveValue('230')
  await expect(cifra()).toHaveText('= 5 A')
})

test('con otras unidades sale lo mismo, y se ve en la unidad elegida', async () => {
  await escribir({ Tensión: '0,23', Resistencia: '0,046' })
  await unidad('Unidad de la tensión', 'kV')
  await unidad('Unidad de la resistencia', 'kΩ')
  await expect(cifra()).toHaveText('= 5 A')
  await unidad('Ver el resultado en', 'mA')
  await expect(cifra()).toHaveText('= 5000 mA')
})

test('un aviso espera a que se acabe de escribir, sale junto a su campo y dice cómo arreglarlo', async () => {
  const aviso = pagina.getByText('Con un 0 no se puede calcular. Escribe un número mayor que 0.')
  await campo('Tensión').fill('230')
  await campo('Resistencia').pressSequentially('0')
  await expect(resultado()).toHaveText('Termina de escribir la resistencia y aquí verás la intensidad.')
  expect(await aviso.count()).toBe(0)
  // Al seguir escribiendo, el 0 era solo el principio de 0,5.
  await campo('Resistencia').pressSequentially(',5')
  await expect(cifra()).toHaveText('= 460 A')
  await expect(campo('Resistencia')).toHaveAttribute('aria-invalid', 'false')

  await campo('Resistencia').fill('0')
  await expect(aviso).toBeVisible() // tras la pausa, sin salir del campo
  await expect(campo('Resistencia')).toHaveAttribute('aria-invalid', 'true')
  await expect(campo('Resistencia')).toHaveAccessibleDescription(/Con un 0 no se puede calcular/)
  await expect(campo('Tensión')).toHaveAttribute('aria-invalid', 'false')
  await expect(resultado()).toHaveText('Revisa la resistencia para ver la intensidad.')
})

test('ningún dato imposible da resultado, en ninguna de las tres formas', async () => {
  const imposibles = { '0': 'Con un 0', '-5': 'Quita el signo menos', hola: 'Escribe solo cifras', '1234567890123': 'caben 12 cifras' }
  const formas = { Intensidad: ['Tensión', 'Resistencia'], Tensión: ['Intensidad', 'Resistencia'], Resistencia: ['Tensión', 'Intensidad'] }
  for (const [buscada, datos] of Object.entries(formas)) {
    await buscar(buscada)
    for (const dato of datos) {
      for (const nombre of datos) await campo(nombre).fill('2')
      await expect(cifra()).toBeVisible()
      for (const [texto, aviso] of Object.entries(imposibles)) {
        await campo(dato).fill(texto)
        await campo(dato).press('Enter')
        await expect(campo(dato)).toHaveAccessibleDescription(new RegExp(aviso))
        await expect(resultado()).toHaveText(/^Revisa /)
      }
    }
  }
})

test('1.500 pregunta, y la respuesta queda escrita en el campo', async () => {
  for (const [respuesta, sale] of [
    ['1500', '= 1500 A'],
    ['1,5', '= 1,5 A']
  ] as const) {
    await escribir({ Tensión: '1.500', Resistencia: '1' })
    await expect(pagina.getByText('«1.500» se puede leer de dos formas. ¿Cuál es?')).toBeVisible()
    await expect(resultado()).toHaveText('Responde a la pregunta sobre la tensión para ver la intensidad.')
    await pagina.getByRole('button', { name: respuesta, exact: true }).click()
    await expect(campo('Tensión')).toHaveValue(respuesta)
    await expect(campo('Tensión')).toBeFocused()
    await expect(cifra()).toHaveText(sale)
  }
})

test('el resultado se quita en cuanto un dato deja de valer', async () => {
  await escribir({ Tensión: '230', Resistencia: '46' })
  await expect(cifra()).toHaveText('= 5 A')
  await campo('Resistencia').fill('')
  await expect(resultado()).toHaveText('Escribe la resistencia y aquí verás la intensidad.')
  await expect(pagina.getByText('I = 230 V / 46 Ω')).toHaveCount(0)
})

test('se puede usar entera sin ratón', async () => {
  await expect(campo('Tensión')).toBeFocused() // se escribe nada más abrir
  await pagina.keyboard.type('230')
  await pagina.keyboard.press('Tab') // la unidad
  await pagina.keyboard.press('Tab')
  await expect(campo('Resistencia')).toBeFocused()
  await pagina.keyboard.type('46')
  await expect(cifra()).toHaveText('= 5 A')
  await pagina.keyboard.press('Tab')
  await pagina.keyboard.press('Tab')
  await pagina.keyboard.press('ArrowRight')
  await expect(cifra()).toHaveText('= 5000 mA')
  for (let i = 0; i < 5; i++) await pagina.keyboard.press('Shift+Tab')
  await expect(pagina.getByRole('radio', { name: /^Intensidad/ })).toBeFocused()
  await pagina.keyboard.press('ArrowRight')
  await expect(resultado()).toHaveText('Escribe la intensidad y aquí verás la tensión.')
  // La pregunta también se contesta con el teclado.
  await campo('Intensidad').focus()
  await pagina.keyboard.type('1.500')
  await pagina.keyboard.press('Enter')
  await expect(pagina.getByRole('button', { name: '1500', exact: true })).toBeVisible()
  await pagina.keyboard.press('Tab')
  await pagina.keyboard.press('Tab')
  await expect(pagina.getByRole('button', { name: '1500', exact: true })).toBeFocused()
  await pagina.keyboard.press('Enter')
  await expect(cifra()).toHaveText('= 69000 V')
})

test('cabe sin desplazarse y nada cambia de sitio al salir un resultado, un aviso o la pregunta', async () => {
  for (const [ancho, alto] of [[1280, 720], [1920, 1080]] as const) {
    await app.evaluate(({ BrowserWindow }, medida) => {
      const [ventana] = BrowserWindow.getAllWindows()
      ventana?.setMinimumSize(1, 1)
      ventana?.setContentSize(...medida)
    }, [ancho, alto] as [number, number])
    await expect.poll(() => pagina.evaluate(() => [innerWidth, innerHeight])).toEqual([ancho, alto])
    await escribir({ Tensión: '', Resistencia: '' })
    const sitios = () =>
      pagina.evaluate(() => {
        const cajas = [...document.querySelectorAll('main input[type=text], main section, main [role=status]')].map((caja) => {
          const { top, left, width, height } = caja.getBoundingClientRect()
          return [top, left, width, height].map(Math.round)
        })
        const sobra = [...document.querySelectorAll('main, main *')]
          .filter((caja) => getComputedStyle(caja).overflowY === 'auto')
          .map((caja) => [caja.scrollHeight - caja.clientHeight, caja.scrollWidth - caja.clientWidth])
        return { cajas, sobra }
      })
    const vacia = await sitios()
    expect(vacia.sobra).toEqual([[0, 0]])
    const casos = [
      { Tensión: '230', Resistencia: '46' },
      { Tensión: '230', Resistencia: '0' },
      { Tensión: '1.500', Resistencia: '46' },
      { Tensión: '12 voltios', Resistencia: '1234567890123' }
    ]
    for (const datos of casos) {
      await escribir(datos)
      await campo('Resistencia').press('Enter')
      expect(await sitios(), JSON.stringify(datos)).toEqual(vacia)
    }
  }
})

test('nada de lo anterior ha dado errores ni ha chocado con la CSP', () => {
  expect(fallos).toEqual([])
})
