import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { abrirApp } from './abrir'
import { manejar } from './pantalla'

let app: ElectronApplication
let pagina: Page
let fallos: string[]
let { resultado, campo, cifras, ir, unidad, escribir } = {} as ReturnType<typeof manejar>

test.beforeAll(async ({}, info) => {
  ;({ app, pagina, fallos } = await abrirApp(info))
  ;({ resultado, campo, cifras, ir, unidad, escribir } = manejar(pagina))
})

test.beforeEach(async () => {
  await pagina.evaluate(() => location.reload())
  await expect(resultado()).toHaveText('Escribe la tensión y la resistencia y aquí verás la intensidad.')
})

test.afterAll(async () => {
  await app?.close()
})

const P = 'Potencia eléctrica absorbida'
const visible = (texto: string) => expect(pagina.getByText(texto, { exact: true })).toBeVisible()

test('monofásica: 2300 W, 230 V y cos φ 1 dan 10 A, con la fórmula y los números', async () => {
  await ir('Monofásica')
  await expect(resultado()).toHaveText('Escribe la potencia, la tensión y el cos φ y aquí verás la intensidad.')
  await escribir({ [P]: '2300', Tensión: '230', 'cos φ': '1' })
  await expect(cifras()).toHaveText(['= 10 A'])
  for (const paso of ['I = P / (V · cos φ)', 'I = 2300 W / (230 V · 1)', 'I = 10 A']) await visible(paso)
})

test('trifásica: 10 kW, 400 V y cos φ 0,9 dan 16,04 A, y la tensión es entre fases', async () => {
  await ir('Trifásica')
  await expect(resultado()).toHaveText('Escribe la potencia, la tensión entre fases y el cos φ y aquí verás la intensidad.')
  await expect(campo('Tensión entre fases')).toHaveAccessibleDescription(/entre dos fases, no entre fase y neutro/)
  await escribir({ [P]: '10', 'Tensión entre fases': '400', 'cos φ': '0,9' })
  await unidad('Unidad de la potencia', 'kW')
  await expect(cifras()).toHaveText(['≈ 16,04 A'])
  for (const paso of ['I = P / (√3 · V · cos φ)', 'P = 10 kW = 10000 W', 'I = 10000 W / (√3 · 400 V · 0,9)', 'I ≈ 16,04 A']) await visible(paso)
})

test('consumo: 2000 W, 3 h y 0,15 €/kWh dan a la vez 6 kWh y 0,90 €', async () => {
  await ir('Consumo y coste')
  await expect(resultado()).toHaveText('Escribe la potencia, el tiempo y el precio y aquí verás la energía y el coste.')
  await escribir({ Potencia: '2000', 'Tiempo encendido': '3' })
  // El precio lo pone quien la usa: sin él no hay resultado.
  await expect(campo('Precio del kWh')).toHaveValue('')
  await expect(resultado()).toHaveText('Escribe el precio y aquí verás la energía y el coste.')
  await escribir({ 'Precio del kWh': '0,15' })
  await expect(cifras()).toHaveText(['= 6 kWh', '= 0,90 €'])
  for (const paso of ['E = P · t', 'coste = E · precio', 'E = 2 kW · 3 h', 'coste = 6 kWh · 0,15 €/kWh', 'coste = 0,90 €']) await visible(paso)
  await unidad('Ver la energía en', 'Wh')
  await expect(cifras()).toHaveText(['= 6000 Wh', '= 0,90 €'])
})

test('con otras unidades sale lo mismo', async () => {
  for (const calculo of ['Monofásica', 'Trifásica']) {
    await ir(calculo)
    const tension = calculo === 'Trifásica' ? 'Tensión entre fases' : 'Tensión'
    await escribir({ [P]: '2300', [tension]: '230', 'cos φ': '1' })
    const antes = await cifras().allTextContents()
    await escribir({ [P]: '2,3', [tension]: '0,23' })
    await unidad('Unidad de la potencia', 'kW')
    await unidad(`Unidad de la ${tension.replace('T', 't')}`, 'kV')
    await expect(cifras()).toHaveText(antes)
  }
  await ir('Consumo y coste')
  await escribir({ Potencia: '2000', 'Tiempo encendido': '1', 'Precio del kWh': '0,15' })
  for (const [tiempo, cual] of [['1', 'días'], ['24', 'h'], ['1440', 'min']] as const) {
    await escribir({ 'Tiempo encendido': tiempo })
    await unidad('Unidad del tiempo', cual)
    await expect(cifras()).toHaveText(['= 48 kWh', '= 7,20 €'])
  }
})

test('la potencia es la absorbida, con el aviso de la placa siempre a la vista, y el cos φ se explica sin rellenarlo', async () => {
  const aviso = '¿Es un motor? Su placa indica la potencia en el eje, que es menor que la absorbida.'
  for (const calculo of ['Monofásica', 'Trifásica']) {
    await ir(calculo)
    await visible(aviso)
    await expect(campo('cos φ')).toHaveValue('')
    await expect(campo('cos φ')).toHaveAccessibleDescription(/qué parte de la corriente se aprovecha/)
    await campo(P).fill('5,5')
    await visible(aviso)
  }
})

test('ningún dato imposible da resultado', async () => {
  const comunes = { '-5': 'Quita el signo menos', hola: 'Escribe solo cifras', '1234567890123': 'caben 12 cifras' }
  const conCero = { ...comunes, '0': 'Con un 0' }
  const pantallas = {
    Monofásica: { [P]: comunes, Tensión: conCero, 'cos φ': { ...conCero, '1,01': 'No puede pasar de 1' } },
    Trifásica: { [P]: comunes, 'Tensión entre fases': conCero, 'cos φ': { ...conCero, '1,01': 'No puede pasar de 1' } },
    'Consumo y coste': { Potencia: comunes, 'Tiempo encendido': comunes, 'Precio del kWh': comunes }
  }
  for (const [calculo, datos] of Object.entries(pantallas)) {
    await ir(calculo)
    for (const [dato, imposibles] of Object.entries(datos)) {
      for (const nombre of Object.keys(datos)) await campo(nombre).fill('1')
      await expect(cifras().first()).toBeVisible()
      for (const [texto, aviso] of Object.entries(imposibles)) {
        await campo(dato).fill(texto)
        await campo(dato).press('Enter')
        await expect(campo(dato)).toHaveAccessibleDescription(new RegExp(aviso))
        await expect(resultado()).toHaveText(/^Revisa /)
        await expect(cifras()).toHaveCount(0)
      }
    }
  }
})

test('1.500 pregunta en los tres, y el resultado se quita en cuanto falta un dato', async () => {
  for (const [calculo, dato, otros] of [
    ['Monofásica', P, { Tensión: '1', 'cos φ': '1' }],
    ['Trifásica', P, { 'Tensión entre fases': '1', 'cos φ': '1' }],
    ['Consumo y coste', 'Potencia', { 'Tiempo encendido': '1', 'Precio del kWh': '1' }]
  ] as const) {
    await ir(calculo)
    await escribir({ [dato]: '1.500', ...otros })
    await expect(resultado()).toHaveText(/^Responde a la pregunta sobre la potencia/)
    await pagina.getByRole('button', { name: '1500', exact: true }).click()
    await expect(campo(dato)).toHaveValue('1500')
    await expect(cifras().first()).toBeVisible()
    await campo(dato).fill('')
    await expect(resultado()).toHaveText(/^Escribe la potencia y aquí verás/)
    await expect(pagina.getByText('1500 W')).toHaveCount(0)
  }
})

test('los saltos del redondeo salen en pantalla como en la especificación', async () => {
  await ir('Consumo y coste')
  await escribir({ Potencia: '1', 'Tiempo encendido': '1' })
  await unidad('Unidad de la potencia', 'kW')
  // 1 kWh justo: el coste es el precio.
  for (const [precio, sale] of [
    ['0', '= 0,00 €'], ['0,0099', 'menos de 0,01 €'], ['0,00999', 'menos de 0,01 €'], ['0,01', '= 0,01 €'], ['0,0149', '≈ 0,01 €'],
    ['0,015', '≈ 0,02 €'], ['0,9949', '≈ 0,99 €'], ['0,995', '≈ 1,00 €'], ['1,0049', '≈ 1,00 €'], ['1,005', '≈ 1,01 €']
  ] as const) {
    await escribir({ 'Precio del kWh': precio })
    await expect(cifras()).toHaveText(['= 1 kWh', sale])
    if (sale.startsWith('menos')) await visible('coste: menos de 0,01 €')
  }
  await ir('Monofásica')
  // Con 1 V y cos φ 1, los amperios son los vatios.
  await escribir({ Tensión: '1', 'cos φ': '1' })
  for (const [potencia, sale] of [
    ['0,9994', '≈ 0,999 A'], ['0,9995', '≈ 1 A'], ['0,9999', '≈ 1 A'], ['1', '= 1 A'], ['1,0049', '≈ 1 A'], ['1,005', '≈ 1,01 A']
  ] as const) {
    await escribir({ [P]: potencia })
    await expect(cifras()).toHaveText([sale])
  }
  await escribir({ [P]: '0,9995' })
  await unidad('Ver el resultado en', 'mA')
  await expect(cifras()).toHaveText(['= 999,5 mA'])
})

test('cada cálculo conserva lo suyo al ir a otro y volver, también las unidades', async () => {
  const pasar = async (revisar: boolean) => {
    const datos = [
      ['Ley de Ohm', { Tensión: '12', Resistencia: '4' }, 'Unidad de la resistencia', 'kΩ', ['= 0,003 A']],
      ['Monofásica', { [P]: '3,5', Tensión: '230', 'cos φ': '1' }, 'Unidad de la potencia', 'kW', ['≈ 15,22 A']],
      ['Trifásica', { [P]: '5500', 'Tensión entre fases': '0,4', 'cos φ': '0,85' }, 'Unidad de la tensión entre fases', 'kV', ['≈ 9,34 A']],
      ['Consumo y coste', { Potencia: '60', 'Tiempo encendido': '90', 'Precio del kWh': '0,2' }, 'Unidad del tiempo', 'min', ['= 0,09 kWh', '≈ 0,02 €']]
    ] as const
    for (const [calculo, escritos, grupo, cual, sale] of datos) {
      await ir(calculo)
      if (!revisar) {
        await escribir(escritos)
        await unidad(grupo, cual)
      }
      for (const [nombre, texto] of Object.entries(escritos)) await expect(campo(nombre)).toHaveValue(texto)
      await expect(cifras()).toHaveText([...sale])
    }
  }
  await pasar(false)
  await pasar(true)
  // Un aviso también sigue ahí al volver.
  await campo('Potencia').fill('-1')
  await ir('Trifásica')
  await ir('Consumo y coste')
  await expect(resultado()).toHaveText('Revisa la potencia para ver la energía y el coste.')
})

test('se puede usar entera sin ratón', async () => {
  const pulsar = async (tecla: string, veces = 1) => {
    for (let i = 0; i < veces; i++) await pagina.keyboard.press(tecla)
  }
  const menu = (nombre: string) => pagina.getByRole('navigation').getByRole('button', { name: nombre })
  await menu('Ley de Ohm').focus()
  await pulsar('Tab')
  await expect(menu('Monofásica')).toBeFocused()
  await pulsar('Enter')
  await expect(menu('Monofásica')).toHaveAttribute('aria-current', 'page')
  await expect(campo(P)).toBeFocused() // se escribe nada más abrir
  await pagina.keyboard.type('2,3')
  await pulsar('Tab')
  await pulsar('ArrowRight') // kW
  await pulsar('Tab')
  await expect(campo('Tensión')).toBeFocused()
  await pagina.keyboard.type('230')
  await pulsar('Tab', 2)
  await expect(campo('cos φ')).toBeFocused()
  await pagina.keyboard.type('1')
  await expect(cifras()).toHaveText(['= 10 A'])
  await pulsar('Tab')
  await pulsar('ArrowRight')
  await expect(cifras()).toHaveText(['= 10000 mA'])

  await menu('Consumo y coste').focus()
  await pulsar('Enter')
  await expect(campo('Potencia')).toBeFocused()
  await pagina.keyboard.type('2000')
  await pulsar('Tab', 2)
  await pagina.keyboard.type('3')
  await pulsar('Tab', 2)
  await expect(campo('Precio del kWh')).toBeFocused()
  await pagina.keyboard.type('0,15')
  await pulsar('Tab') // el precio tiene una sola unidad: lo siguiente ya es la de la energía
  await pulsar('ArrowRight')
  await expect(cifras()).toHaveText(['= 6000 Wh', '= 0,90 €'])
})

test('cabe sin desplazarse y nada cambia de sitio al salir un resultado, un aviso o la pregunta', async () => {
  const sitios = () =>
    pagina.evaluate(() => {
      // Lo que se ve: los paneles y el marco, que tienen borde, los campos y la pantalla del resultado.
      const cajas = [...document.querySelectorAll('main *')]
        .filter((caja) => caja.matches('input[type=text], [role=status]') || (caja.matches('div, section') && getComputedStyle(caja).borderTopWidth !== '0px'))
        .map((caja) => {
          const { top, left, width, height } = caja.getBoundingClientRect()
          return [top, left, width, height].map(Math.round)
        })
      const sobra = [...document.querySelectorAll('main, main *')]
        .filter((caja) => getComputedStyle(caja).overflowY === 'auto' || caja.getAttribute('role') === 'status')
        .map((caja) => [caja.scrollHeight - caja.clientHeight, caja.scrollWidth - caja.clientWidth])
      return { cajas, sobra }
    })
  const pantallas = {
    Monofásica: [P, 'Tensión', 'cos φ'],
    Trifásica: [P, 'Tensión entre fases', 'cos φ'],
    'Consumo y coste': ['Potencia', 'Tiempo encendido', 'Precio del kWh']
  }
  const casos = [['5500', '400', '0,85'], ['5', '10', '0,15'], ['60,5', '45,5', '0,1537'], ['-1', '-1', '-1'], ['1.500', '1.500', '1.500'], ['hola', 'hola', 'hola'], ['1234567890123', '1234567890123', '1234567890123']]
  for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
    await pagina.setViewportSize({ width, height })
    for (const [calculo, campos] of Object.entries(pantallas)) {
      await ir(calculo)
      for (const nombre of campos) await campo(nombre).fill('')
      // Las unidades que dan la explicación más larga.
      await unidad(calculo === 'Consumo y coste' ? 'Unidad del tiempo' : 'Unidad de la potencia', calculo === 'Consumo y coste' ? 'min' : 'kW')
      await unidad(calculo === 'Consumo y coste' ? 'Ver la energía en' : 'Ver el resultado en', calculo === 'Consumo y coste' ? 'Wh' : 'mA')
      const vacia = await sitios()
      expect(vacia.cajas).toHaveLength(7) // dos paneles, tres campos, el marco y la pantalla
      expect(vacia.sobra).toEqual([[0, 0], [0, 0]])
      for (const caso of casos) {
        for (const [i, nombre] of campos.entries()) await campo(nombre).fill(caso[i] ?? '')
        await campo(campos[2] ?? '').press('Enter')
        expect(await sitios(), `${calculo} a ${width}: ${caso.join(', ')}`).toEqual(vacia)
      }
    }
  }
})

test('nada de lo anterior ha dado errores ni ha chocado con la CSP', () => {
  expect(fallos).toEqual([])
})
