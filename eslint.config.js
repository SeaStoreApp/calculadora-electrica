import css from '@eslint/css'
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import boundaries from 'eslint-plugin-boundaries'
import tseslint from 'typescript-eslint'

// Límites entre módulos. Cada carpeta de esta lista es un módulo, y un archivo que no esté en ninguno da
// error. `partialMatch: false` cuenta la ruta desde la raíz.
// El orden importa: gana el primero que encaja. Si `src/renderer` fuera antes que `src/renderer/tema`, todo
// contaría como un solo módulo y podrían saltarse los límites sin ningún aviso.
const modulos = [
  { type: 'principal', pattern: 'src/main' },
  { type: 'motor', pattern: 'src/motor' },
  { type: 'calculo', pattern: 'src/renderer/calculos/*' },
  { type: 'componentes', pattern: 'src/renderer/componentes' },
  { type: 'tema', pattern: 'src/renderer/tema' },
  { type: 'textos', pattern: 'src/renderer/textos' },
  { type: 'interfaz', pattern: 'src/renderer' }
].map((modulo) => ({ ...modulo, partialMatch: false }))

// Qué módulos puede usar cada uno. Lo que no aparece aquí está prohibido.
const permitido = {
  interfaz: ['calculo', 'componentes', 'motor', 'tema', 'textos'],
  calculo: ['componentes', 'motor', 'tema', 'textos'],
  componentes: ['motor', 'tema', 'textos']
}

// Al final, las propiedades de los componentes propios que se leen en pantalla.
const ATRIBUTOS_VISIBLES =
  '/^(alt|title|placeholder|label|aria-label|aria-description|aria-roledescription|aria-valuetext|titulo|texto|etiqueta|aviso|ayuda|conArticulo|enPalabras|espera)$/'
const DENTRO = ':matches(JSXElement, JSXFragment) > JSXExpressionContainer'
const sinTextosSueltos = [
  'JSXText[value=/\\p{L}/u]',
  `${DENTRO} > Literal[value=/\\p{L}/u]`,
  `${DENTRO} > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
  `${DENTRO} > :matches(LogicalExpression, ConditionalExpression) > Literal[value=/\\p{L}/u]`,
  `${DENTRO} > :matches(LogicalExpression, ConditionalExpression) > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
  `JSXAttribute[name.name=${ATRIBUTOS_VISIBLES}] Literal[value=/\\p{L}/u]`,
  `JSXAttribute[name.name=${ATRIBUTOS_VISIBLES}] TemplateElement[value.raw=/\\p{L}/u]`
].map((selector) => ({ selector, message: 'Los textos van solo en src/renderer/textos/.' }))

const COLOR = /#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(rgb|hsl)a?\(/i
const sinColoresSueltos = [`Literal[value=${COLOR}]`, `TemplateElement[value.raw=${COLOR}]`].map((selector) => ({
  selector,
  message: 'Los colores van solo en src/renderer/tema/.'
}))

// `style` solo pasa datos al CSS, en variables propias (`--algo`).
const sinEstilosSueltos = {
  selector: 'JSXAttribute[name.name="style"] ObjectExpression > Property:not([key.value=/^--/])',
  message: 'El aspecto va en el CSS del módulo; `style` solo le pasa variables.'
}

// Lo mismo para el CSS: fuera de tema/, los colores, las letras y las medidas son siempre `var(--...)`.
// Se admiten las unidades que dependen del hueco o del texto, no de una medida elegida a mano.
const UNIDADES_LIBRES = ['fr', 'ch', 'vh', 'deg']
const soloTema = {
  meta: { languages: ['css/css'] },
  create(contexto) {
    const { lexer } = contexto.sourceCode
    const avisar = (node, que) => contexto.report({ node, message: `${que} van solo en src/renderer/tema/.` })
    const avisarAjeno = (node) => contexto.report({ node, message: 'Los archivos de otro módulo no se usan desde el CSS.' })
    let propiedad = ''
    return {
      Declaration: (nodo) => (propiedad = nodo.property),
      'Declaration Hash': (nodo) => avisar(nodo, 'Los colores'),
      'Declaration Function'(nodo) {
        if (/^(rgb|hsl)a?$|^(hwb|lab|lch|oklab|oklch|color|color-mix)$/i.test(nodo.name)) avisar(nodo, 'Los colores')
      },
      'Declaration Identifier'(nodo) {
        if (lexer.match('<named-color>', nodo.name).matched) avisar(nodo, 'Los colores')
        if (/^font(-family)?$/.test(propiedad) && !nodo.name.startsWith('--') && nodo.name !== 'inherit')
          avisar(nodo, 'Las letras')
      },
      'Declaration String'(nodo) {
        if (/^font(-family)?$/.test(propiedad)) avisar(nodo, 'Las letras')
      },
      'Declaration Dimension'(nodo) {
        if (!UNIDADES_LIBRES.includes(nodo.unit)) avisar(nodo, 'Las medidas')
      },
      'Declaration :matches(String, Url)'(nodo) {
        if (nodo.value.startsWith('../')) avisarAjeno(nodo)
      },
      // El valor de una variable propia (`--algo: ...`) llega sin analizar, como texto.
      'Declaration > Raw'(nodo) {
        if (/url\(\s*['"]?\.\.\//.test(nodo.value)) avisarAjeno(nodo)
        const valor = nodo.value.replace(/url\([^)]*\)|--[\w-]+/g, '')
        const palabras = valor.match(/[a-z]+/gi) ?? []
        if (COLOR.test(valor) || palabras.some((p) => lexer.match('<named-color>', p).matched))
          avisar(nodo, 'Los colores')
        const unidades = [...valor.matchAll(/(?<![\w#])[\d.]+([a-z]+)/gi)].map(([, unidad]) => unidad)
        if (unidades.some((unidad) => !UNIDADES_LIBRES.includes(unidad))) avisar(nodo, 'Las medidas')
      }
    }
  }
}

export default defineConfig(
  { ignores: ['out/', 'dist/', 'test-results/', 'playwright-report/'] },
  { files: ['**/*.{js,mjs,ts,tsx}'], extends: [js.configs.recommended] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } }
  },
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly' } }
  },
  {
    // Playwright obliga a escribir `{}` cuando una prueba no usa sus utilidades.
    files: ['tests/{e2e,paquete}/**'],
    rules: { 'no-empty-pattern': 'off' }
  },
  {
    files: ['src/**'],
    ignores: ['**/*.css'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': modulos,
      'import/resolver': { node: { extensions: ['.ts', '.tsx'] } }
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkUnknownLocals: true,
          message:
            'Límite entre módulos: este archivo no puede importar «{{ dependency.source }}». Un módulo solo se usa a través de su index.ts.',
          policies: Object.entries(permitido).map(([desde, hacia]) => ({
            from: { element: { type: desde } },
            allow: { to: { element: { type: hacia, fileInternalPath: 'index.ts' } } }
          }))
        }
      ]
    }
  },
  {
    // El motor son funciones puras: con los mismos datos, siempre el mismo resultado. `no-undef` prohíbe todo
    // lo que no sea del propio lenguaje (pantalla, internet, reloj…), y lo demás se prohíbe por su nombre.
    files: ['src/motor/**'],
    languageOptions: { parserOptions: { lib: ['es2024'] } },
    rules: {
      'no-undef': 'error',
      'no-restricted-globals': ['error', 'Date', 'Intl', 'Math', 'globalThis'],
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^(?!\\./|decimal\\.js$)', message: 'El motor solo usa decimal.js y sus propios archivos.' }] }
      ],
      'no-restricted-syntax': [
        'error',
        { selector: 'ImportExpression', message: 'El motor no carga nada sobre la marcha.' },
        { selector: 'MemberExpression[property.name=/^(random|toLocale)/]', message: 'El motor no depende del azar ni del idioma.' }
      ]
    }
  },
  {
    files: ['src/renderer/**'],
    ignores: ['src/renderer/tema/**', 'src/renderer/textos/**', '**/*.css'],
    rules: { 'no-restricted-syntax': ['error', ...sinTextosSueltos, ...sinColoresSueltos, sinEstilosSueltos] }
  },
  {
    files: ['src/**/*.css'],
    ignores: ['src/renderer/tema/**'],
    language: 'css/css',
    plugins: { css, calculadora: { rules: { 'solo-tema': soloTema } } },
    rules: { 'calculadora/solo-tema': 'error' }
  }
)
