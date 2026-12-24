import { ESLint } from 'eslint'
import { beforeAll, expect, it } from 'vitest'

// Solo las reglas de los límites, que no necesitan los tipos: así tarda mucho menos.
const eslint = new ESLint({
  overrideConfig: { languageOptions: { parserOptions: { projectService: false } } },
  ruleFilter: ({ ruleId }) => /^(boundaries\/|no-restricted-syntax$)/.test(ruleId)
})
// La primera vez tarda en cargar las reglas.
beforeAll(() => saltan('', PANTALLA), 30_000)

const PANTALLA = 'src/renderer/App.tsx'

/** Las reglas de los límites que salta `codigo` si estuviera en `archivo`, que tiene que existir. */
async function saltan(codigo: string, archivo: string): Promise<string[]> {
  const [resultado] = await eslint.lintText(codigo, { filePath: archivo })
  return resultado?.messages.map(({ ruleId, message }) => ruleId ?? message) ?? []
}

it.each([
  ['la interfaz usa el proceso principal', PANTALLA, "import '../main/rutas'"],
  ['el proceso principal usa la interfaz', 'src/main/index.ts', "import '../renderer/textos'"],
  ['se entra en un archivo interno', PANTALLA, "import './tema/pixel'"],
  ['los textos usan el tema', 'src/renderer/textos/index.ts', "import '../tema'"]
])('no se admite que %s', async (_caso, archivo, codigo) => {
  expect(await saltan(codigo, archivo)).toEqual(['boundaries/dependencies'])
})

it('un módulo se usa por su index.ts', async () => {
  expect(await saltan("import './tema'", PANTALLA)).toEqual([])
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
