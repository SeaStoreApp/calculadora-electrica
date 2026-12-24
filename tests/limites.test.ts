import { ESLint } from 'eslint'
import { beforeAll, expect, it } from 'vitest'

// Solo las reglas de los límites, que no necesitan los tipos: así tarda mucho menos.
const eslint = new ESLint({
  overrideConfig: { languageOptions: { parserOptions: { projectService: false } } },
  ruleFilter: ({ ruleId }) => /^(boundaries\/|no-restricted-|no-undef$)/.test(ruleId)
})
// La primera vez tarda en cargar las reglas.
beforeAll(() => saltan('', PANTALLA), 30_000)

const PANTALLA = 'src/renderer/App.tsx'
const MOTOR = 'src/motor/index.ts'
const CALCULO = 'src/renderer/calculos/ohm/Ohm.tsx'
const COMPONENTE = 'src/renderer/componentes/Cifra.tsx'

/** Las reglas de los límites que salta `codigo` si estuviera en `archivo`, que tiene que existir. */
async function saltan(codigo: string, archivo: string): Promise<string[]> {
  const [resultado] = await eslint.lintText(codigo, { filePath: archivo })
  return resultado?.messages.map(({ ruleId, message }) => ruleId ?? message) ?? []
}

it.each([
  ['la interfaz usa el proceso principal', PANTALLA, "import '../main/rutas'"],
  ['el proceso principal usa la interfaz', 'src/main/index.ts', "import '../renderer/textos'"],
  ['se entra en un archivo interno', PANTALLA, "import './tema/pixel'"],
  ['los textos usan el tema', 'src/renderer/textos/index.ts', "import '../tema'"],
  ['el proceso principal usa el motor', 'src/main/index.ts', "import '../motor'"],
  ['los textos usan el motor', 'src/renderer/textos/index.ts', "import '../../motor'"],
  ['un componente usa un cálculo', COMPONENTE, "import '../calculos/ohm'"],
  ['un cálculo usa la pantalla que lo contiene', CALCULO, "import '../../App'"],
  ['un cálculo entra en un archivo interno de los componentes', CALCULO, "import '../../componentes/Cifra'"],
  ['un cálculo entra en un archivo interno del motor', CALCULO, "import '../../../motor/numeros'"]
])('no se admite que %s', async (_caso, archivo, codigo) => {
  expect(await saltan(codigo, archivo)).toEqual(['boundaries/dependencies'])
})

it('un módulo se usa por su index.ts', async () => {
  expect(await saltan("import './tema'; import '../motor'", PANTALLA)).toEqual([])
  expect(await saltan("import '../../componentes'; import '../../../motor'", CALCULO)).toEqual([])
})

it.each([
  ['la interfaz', "import '../renderer/textos'"],
  ['el proceso principal', "import '../main/rutas'"],
  ['React', "import 'react'"],
  ['Electron', "import 'electron'"],
  ['los archivos del ordenador', "import 'node:fs'"],
  ['una carga aplazada', "await import('react')"],
  ['la pantalla', "document.title = ''"],
  ['la ventana', 'window.close()'],
  ['internet', "void fetch('https://example.com')"],
  ['una petición antigua', 'new XMLHttpRequest()'],
  ['lo guardado', "localStorage.getItem('a')"],
  ['el sistema', 'process.exit()'],
  ['el reloj', 'performance.now()'],
  ['una espera', 'setTimeout(() => {}, 1)'],
  ['la fecha', 'new Date()'],
  ['el azar', 'Math.random()'],
  ['el azar de la librería', 'Decimal.random()'],
  ['el idioma de Windows', "new Intl.NumberFormat('es')"],
  ['el idioma de Windows, por otra vía', '(1).toLocaleString()'],
  ['un rodeo', 'globalThis.close()']
])('el motor no puede usar %s', async (_caso, codigo) => {
  expect(await saltan(`import { Decimal } from 'decimal.js'; void Decimal; ${codigo}`, MOTOR)).not.toEqual([])
})

it('el motor usa decimal.js y sus propios archivos', async () => {
  const codigo = "import { Decimal } from 'decimal.js'; import './index'; export const x = new Decimal('1').toFixed()"
  expect(await saltan(codigo, MOTOR)).toEqual([])
})

it.each([
  '<p>Hola</p>',
  "<p>{'Hola'}</p>",
  "<p>{Math.random() > 1 && 'Hola'}</p>",
  "<p>{Math.random() > 1 ? 'Hola' : null}</p>",
  '<img alt="Hola" />',
  '<Pagina titulo="Hola" />',
  '<EscenaVacia texto="Hola" />',
  '<Buscador etiqueta="Hola" />',
  '<BotonConAviso aviso="Hola" />',
  '<CampoNumero ayuda="Hola" />',
  '<PantallaResultado espera="Hola" />',
  "<p style={{ color: 'red' }} />",
  "<p style={{ '--color-app': '#ff0000' }} />"
])('no se admite «%s»: los textos, los colores y las medidas tienen su sitio', async (jsx) => {
  expect(await saltan(`export const x = ${jsx}`, PANTALLA)).toEqual(['no-restricted-syntax'])
})

it.each(['<Pagina titulo={textos.titulo} />', '<Boton tipo="secundario" />', "<p style={{ '--avance': 0 }} />", "<p>{estado === 'listo' && <b />}</p>"])(
  'se admite «%s»',
  async (jsx) => {
    expect(await saltan(`export const x = ${jsx}`, PANTALLA)).toEqual([])
  }
)
