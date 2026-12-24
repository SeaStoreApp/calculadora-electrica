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
const boton = (nombre: string) => pagina.getByRole('button', { name: nombre, exact: true })
const letrero = () => pagina.locator('strong', { hasText: /^Ejemplo$/ })
const aviso = () => pagina.getByRole('dialog', { name: 'Ya has escrito datos' })
const buscar = (nombre: string) => pagina.getByRole('radio', { name: new RegExp(`^${nombre}`) }).check()

/** Se nota que es un ejemplo, o no queda nada que lo diga. En `explicacion`, `\s` es el espacio que no se corta. */
async function esEjemplo(si: boolean, explicacion: RegExp) {
  await expect(letrero()).toHaveCount(si ? 1 : 0)
  await expect(pagina.getByRole('heading', { name: 'Datos del ejemplo' })).toHaveCount(si ? 1 : 0)
  await expect(pagina.getByText('Con estos números', { exact: true })).toHaveCount(si ? 1 : 0)
  await expect(pagina.getByText(explicacion)).toHaveCount(si ? 1 : 0)
  await expect(boton('Ver ejemplo')).toHaveCount(si ? 0 : 1)
}

const OHM = {
  Intensidad: [{ Tensión: '230', Resistencia: '46' }, '= 5 A', /^Enchufas una tostadora/, /^Por la tostadora pasan 5\sA\./],
  Tensión: [{ Intensidad: '5', Resistencia: '46' }, '= 230 V', /^Un electricista mide/, /^A la estufa le llegan 230\sV\./],
  Resistencia: [{ Tensión: '230', Intensidad: '5' }, '= 46 Ω', /^Un radiador eléctrico pequeño/, /^La pieza que calienta tiene 46\sΩ mientras/]
} as const

test('los tres ejemplos de Ohm: cada uno, el de lo que se ha elegido calcular', async () => {
  for (const [buscada, [datos, sale, situacion, explicacion]] of Object.entries(OHM)) {
    await buscar(buscada)
    await boton('Ver ejemplo').click()
    for (const [nombre, texto] of Object.entries(datos)) await expect(campo(nombre)).toHaveValue(texto)
    await expect(cifras()).toHaveText([sale])
    await expect(pagina.getByText(situacion)).toBeVisible()
    await esEjemplo(true, explicacion)
    // Sin nada escrito antes no avisa, y al quitarlo no queda ningún número suyo.
    await boton('Quitar ejemplo').click()
    await esEjemplo(false, explicacion)
    for (const nombre of Object.keys(datos)) await expect(campo(nombre)).toHaveValue('')
  }
})

test('los ejemplos de monofásica, trifásica, y consumo y coste', async () => {
  const pantallas = {
    Monofásica: [{ [P]: '2300', Tensión: '230', 'cos φ': '1' }, ['= 10 A'], /^Calientas agua en un hervidor/, /^Mientras calienta, el hervidor toma 10\sA\./],
    Trifásica: [{ [P]: '10', 'Tensión entre fases': '400', 'cos φ': '0,9' }, ['≈ 16,04 A'], /^Un compresor de taller/, /^Por cada una de las tres fases pasan ≈\s16,04\sA\./],
    'Consumo y coste': [{ Potencia: '2000', 'Tiempo encendido': '3', 'Precio del kWh': '0,15' }, ['= 6 kWh', '= 0,90 €'], /^Tienes un radiador/, /^En esas 3 horas gasta 6\skWh, que cuestan 0,90\s€\./]
  } as const
  for (const [calculo, [datos, sale, situacion, explicacion]] of Object.entries(pantallas)) {
    await ir(calculo)
    await boton('Ver ejemplo').click()
    for (const [nombre, texto] of Object.entries(datos)) await expect(campo(nombre)).toHaveValue(texto)
    await expect(cifras()).toHaveText([...sale])
    await expect(pagina.getByText(situacion)).toBeVisible()
    await esEjemplo(true, explicacion)
  }
  // Al ir a otro cálculo y volver, sigue diciendo que es un ejemplo.
  await ir('Trifásica')
  await esEjemplo(true, /^Por cada una de las tres fases/)
})

test('con datos escritos avisa antes, y «Volver a mis datos» los deja tal cual, con sus unidades', async () => {
  await ir('Trifásica')
  await escribir({ [P]: '5500', 'Tensión entre fases': '0,4', 'cos φ': '0,85' })
  await unidad('Unidad de la tensión entre fases', 'kV')
  await unidad('Ver el resultado en', 'mA')
  const mio = await cifras().allTextContents()
  const intacto = async () => {
    for (const [nombre, texto] of Object.entries({ [P]: '5500', 'Tensión entre fases': '0,4', 'cos φ': '0,85' })) await expect(campo(nombre)).toHaveValue(texto)
    await expect(pagina.getByRole('radiogroup', { name: 'Unidad de la tensión entre fases' }).getByRole('radio', { name: 'kV' })).toBeChecked()
    await expect(cifras()).toHaveText(mio)
    await esEjemplo(false, /^Por cada una de las tres fases/)
  }

  // Mientras avisa, no ha cambiado nada; y se puede decir que no, también con Escape.
  await boton('Ver ejemplo').click()
  await expect(aviso()).toBeVisible()
  await expect(campo(P)).toHaveValue('5500')
  await boton('Seguir con mis datos').click()
  await expect(aviso()).toBeHidden()
  await intacto()
  await boton('Ver ejemplo').click()
  await pagina.keyboard.press('Escape')
  await expect(aviso()).toBeHidden()
  await intacto()

  await boton('Ver ejemplo').click()
  await boton('Ver el ejemplo').click()
  await expect(cifras()).toHaveText(['≈ 16,04 A'])
  await boton('Volver a mis datos').click()
  await intacto()
  await expect(boton('Volver a mis datos')).toHaveCount(0)
})

test('también recupera lo que estaba a medias: un aviso, una pregunta y la forma de Ohm elegida', async () => {
  await buscar('Resistencia')
  await escribir({ Tensión: '1.500', Intensidad: '-2' })
  await campo('Intensidad').press('Enter')
  await boton('Ver ejemplo').click()
  await boton('Ver el ejemplo').click()
  // Pasar por los ejemplos de las otras formas no cambia a qué se vuelve.
  await buscar('Tensión')
  await expect(cifras()).toHaveText(['= 230 V'])
  await esEjemplo(true, /^A la estufa le llegan/)
  await boton('Volver a mis datos').click()
  await expect(pagina.getByRole('radio', { name: /^Resistencia/ })).toBeChecked()
  await expect(campo('Tensión')).toHaveValue('1.500')
  await expect(campo('Intensidad')).toHaveValue('-2')
  await expect(pagina.getByText('«1.500» se puede leer de dos formas. ¿Cuál es?')).toBeVisible()
  await expect(resultado()).toHaveText('Revisa la intensidad para ver la resistencia.')
})

test('al cambiar un número o la unidad de un dato deja de ser un ejemplo, y lo mío se sigue pudiendo recuperar', async () => {
  const cambios = [
    [() => campo('Resistencia').fill('23'), '= 10 A'],
    [() => unidad('Unidad de la resistencia', 'kΩ'), '= 0,005 A']
  ] as const
  await escribir({ Tensión: '12', Resistencia: '4' })
  for (const [cambiar, sale] of cambios) {
    await boton('Ver ejemplo').click()
    await boton('Ver el ejemplo').click()
    await esEjemplo(true, /^Por la tostadora/)
    await cambiar()
    await expect(cifras()).toHaveText([sale])
    await esEjemplo(false, /tostadora/)
    await boton('Volver a mis datos').click()
    await expect(campo('Tensión')).toHaveValue('12')
    await expect(cifras()).toHaveText(['= 3 A'])
  }
})

test('entrar en un campo sin cambiarlo, o ver el resultado en otra unidad, sigue siendo el ejemplo', async () => {
  await boton('Ver ejemplo').click()
  await campo('Resistencia').click()
  await campo('Resistencia').press('Enter')
  await campo('Tensión').click()
  await esEjemplo(true, /^Por la tostadora pasan 5\sA\./)
  await unidad('Ver el resultado en', 'mA')
  await esEjemplo(true, /^Por la tostadora pasan 5000\smA\./)
})

test('un doble clic abre el ejemplo y no lo quita', async () => {
  await boton('Ver ejemplo').dblclick()
  await esEjemplo(true, /^Por la tostadora/)
})

test('se puede usar sin ratón, y el teclado no se pierde al cambiar los botones', async () => {
  const tecla = (cual: string) => pagina.keyboard.press(cual)
  await boton('Ver ejemplo').focus()
  await tecla('Enter')
  await expect(boton('Quitar ejemplo')).toBeFocused()
  await tecla('Enter')
  await expect(boton('Ver ejemplo')).toBeFocused()

  await escribir({ Tensión: '12' })
  await boton('Ver ejemplo').focus()
  await tecla('Enter')
  await expect(boton('Ver el ejemplo')).toBeFocused()
  await tecla('Tab')
  await expect(boton('Seguir con mis datos')).toBeFocused()
  await tecla('Enter')
  await expect(boton('Ver ejemplo')).toBeFocused()
  await tecla('Enter')
  await tecla('Enter')
  await expect(boton('Volver a mis datos')).toBeFocused()
  await tecla('Enter')
  await expect(boton('Ver ejemplo')).toBeFocused()
  await expect(campo('Tensión')).toHaveValue('12')
})

test('los ejemplos caben sin desplazarse, y al cambiar un número no se mueve ningún campo', async () => {
  const medidas = () =>
    pagina.evaluate(() => ({
      campos: [...document.querySelectorAll('main input[type=text], main [role=status]')].map((caja) => {
        const { top, left, width, height } = caja.getBoundingClientRect()
        return [top, left, width, height].map(Math.round)
      }),
      sobra: [...document.querySelectorAll('main *')]
        .filter((caja) => getComputedStyle(caja).overflowY === 'auto')
        .map((caja) => [caja.scrollHeight - caja.clientHeight, caja.scrollWidth - caja.clientWidth])
    }))
  const revisar = async (cual: string) => {
    const vacia = await medidas()
    await boton('Ver ejemplo').click()
    expect(await medidas(), cual).toEqual(vacia)
    expect(vacia.sobra, cual).toEqual([[0, 0]])
    // Verlo en otra unidad añade una línea al desarrollo.
    const vista = pagina.getByRole('radiogroup', { name: /^Ver / }).getByRole('radio')
    await vista.nth(1).check()
    expect(await medidas(), `${cual}, en otra unidad`).toEqual(vacia)
    await vista.first().check()
    await pagina.getByRole('textbox').last().fill('0,5')
    expect(await medidas(), `${cual}, cambiado`).toEqual(vacia)
  }
  for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
    await pagina.setViewportSize({ width, height })
    for (const forma of Object.keys(OHM)) {
      await pagina.evaluate(() => location.reload())
      await expect(resultado()).toHaveText(/^Escribe la tensión/)
      await buscar(forma)
      await revisar(`${forma} a ${width}`)
    }
    for (const calculo of ['Monofásica', 'Trifásica', 'Consumo y coste']) {
      await ir(calculo)
      await revisar(`${calculo} a ${width}`)
    }
  }
})

test('nada de lo anterior ha dado errores ni ha chocado con la CSP', () => {
  expect(fallos).toEqual([])
})
