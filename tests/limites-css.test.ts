import { ESLint } from 'eslint'
import { beforeAll, expect, it } from 'vitest'

const eslint = new ESLint()
// La primera vez tarda en cargar las reglas.
beforeAll(() => avisos(''), 30_000)

async function avisos(declaracion: string, archivo = 'src/renderer/componentes/Prueba.module.css'): Promise<string[]> {
  const [resultado] = await eslint.lintText(`.prueba { ${declaracion} }`, { filePath: archivo })
  return resultado?.messages.map(({ message }) => message.split(/ (?:van|no se) /)[0] ?? '') ?? []
}

it.each([
  ['color: #2dd4bf', 'Los colores'],
  ['background: rgb(0 0 0 / 50%)', 'Los colores'],
  ['border-color: white', 'Los colores'],
  ['--propia: #fff', 'Los colores'],
  ['--propia: white', 'Los colores'],
  ['--propia: calc(var(--pixel) + 3px)', 'Las medidas'],
  ['background: linear-gradient(red, var(--fondo))', 'Los colores'],
  ["font-family: 'Arial'", 'Las letras'],
  ['font-family: sans-serif', 'Las letras'],
  ['padding: 8px', 'Las medidas'],
  ['margin: calc(var(--pixel) + 1rem)', 'Las medidas'],
  ['transition: color 200ms', 'Las medidas'],
  ["composes: borde from '../../componentes/Borde.module.css'", 'Los archivos de otro módulo'],
  ["background: url('../tema/fondo.png')", 'Los archivos de otro módulo'],
  ["--dibujo: url('../tema/fondo.png')", 'Los archivos de otro módulo']
])('fuera de tema/ no se admite «%s»', async (declaracion, aviso) => {
  expect(await avisos(declaracion)).toEqual([aviso])
})

it.each([
  'color: var(--texto); padding: calc(var(--pixel) * 4) 0',
  'font: var(--letra-boton)',
  'background: currentColor; border-color: transparent',
  'width: 42%; max-width: 38ch; height: 100vh',
  "background: url('./imagenes/marco.png') 0 0 / 100%",
  "--dibujo: url('./imagenes/red-2px.png'); --fila: calc(var(--pixel) * 40)"
])('fuera de tema/ se admite «%s»', async (declaracion) => {
  expect(await avisos(declaracion)).toEqual([])
})

it('dentro de tema/ se definen los colores y las medidas', async () => {
  const enTema = await avisos('--fondo: #0b1622; --espacio: 8px', 'src/renderer/tema/prueba.css')
  expect(enTema.filter((aviso) => /^(Los|Las) /.test(aviso))).toEqual([])
})
