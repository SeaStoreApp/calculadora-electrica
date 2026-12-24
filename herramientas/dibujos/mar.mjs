// El mar aprobado en SeaStore, quieto: sus mismos dibujos con las olas, las estrellas y las algas sin moverse.
import { azar, Lienzo } from './lienzo.mjs'
import { C, ORO } from './paleta.mjs'

// --- Detrás del contenido: la superficie de noche. Se repite en horizontal y se apoya abajo --------

const ANCHO = 480
const ALTO = 270
const MAR = 184
// Hueco sin puntos sueltos del dibujo original. Se conserva para que las estrellas salgan en el mismo sitio.
const bajoElTexto = (x, altura) => x > 8 && x < 225 && altura > 120 && altura < 232
const vuelta = (x, veces, fase = 0) => Math.sin((x / ANCHO) * Math.PI * 2 * veces + fase)
const ESTRELLAS = [[34, 22], [118, 12], [196, 28], [252, 52], [318, 20], [391, 74], [452, 40]]

export function mar() {
  const l = new Lienzo(ANCHO, ALTO, C.fondo)
  l.trama(0, 60, ANCHO, MAR - 60, C.agua1, (_x, y) => (y - 60) / 80)
  l.trama(0, 128, ANCHO, MAR - 128, C.panel, (_x, y) => (y - 128) / 62)
  const r = azar(11)
  for (let i = 0; i < 110; i++) {
    const [x, y, tono] = [r() * ANCHO, 4 + r() * 130, r() < 0.3 ? C.agua6 : C.agua4]
    if (!bajoElTexto(x, ALTO - y)) l.punto(x, y, tono)
  }
  // Islas lejanas
  for (let x = 0; x < ANCHO; x++) {
    const h = Math.round(9 * vuelta(x, 2, 0.6) + 4 * vuelta(x, 5, 1) + 2 * vuelta(x, 13))
    if (h > 0) l.rect(x, MAR - h, 1, h, C.agua3)
  }
  l.rect(0, MAR, ANCHO, ALTO - MAR, C.panel)
  l.rect(0, MAR, ANCHO, 1, C.agua4)
  l.trama(0, MAR + 40, ANCHO, ALTO - MAR - 40, C.agua1, (_x, y) => (y - MAR - 40) / 60)
  for (const [x, y] of ESTRELLAS) l.sprite(x - 1, y - 1, ['.a.', 'aba', '.a.'], { a: C.agua4, b: C.blanco })
  olas(l, r)
  return l
}

/** Líneas más largas y separadas cuanto más cerca. */
function olas(l, r) {
  for (let y = MAR + 3, paso = 3; y < ALTO; y += paso, paso = 3 + Math.floor((y - MAR) / 14)) {
    const largo = 4 + (y - MAR) / 5
    for (let x = r() * 30; x < ANCHO - largo - 4; x += largo + 12 + r() * (40 + (y - MAR) / 2)) {
      const tono = r() < 0.18 ? C.agua5 : r() < 0.5 ? C.agua4 : C.agua3
      l.rect(Math.round(x), y, Math.ceil(largo), 1, tono)
      if (y > MAR + 20) l.rect(Math.round(x + largo - 1), y - 1, Math.ceil(largo * 0.4), 1, tono)
    }
  }
}

// --- Menú: la superficie, arriba, y el fondo marino, abajo -----------------------------------------

const ANCHO_MENU = 120
const VUELTA = (Math.PI * 2) / ANCHO_MENU
/** Filas que la boya y la espuma asoman por encima del agua. */
const SOBRA = 10

export function menuSuperficie() {
  const l = new Lienzo(ANCHO_MENU, SOBRA + 26)
  for (let x = 0; x < ANCHO_MENU; x++) {
    const y = SOBRA + Math.round(11 + 2.2 * Math.sin(x * VUELTA * 3) + 1.2 * Math.sin(x * VUELTA * 7 + 1))
    l.rect(x, y, 1, l.alto - y, C.panel)
  }
  // La luz que entra bajo la superficie
  l.trama(0, SOBRA + 14, ANCHO_MENU, 12, C.agua3, (_x, y) => 1 - (y - SOBRA - 14) / 11)
  for (let x = 0; x < ANCHO_MENU; x++) {
    const y = SOBRA + Math.round(11 + 2.2 * Math.sin(x * VUELTA * 3) + 1.2 * Math.sin(x * VUELTA * 7 + 1))
    l.punto(x, y, C.blanco)
    l.rect(x, y + 1, 1, 2, C.verde2)
    l.punto(x, y + 3, C.verde1)
  }
  l.pegar(boya(), 13, SOBRA - 2)
  return l
}

const CASCO = [
  '....cccc....',
  '...cCCCcc...',
  '..cCCCCccd..',
  '..cCCCCccd..',
  '.cCCCCCcccd.',
  '.cCCCCCCccd.',
  '.cCCCCCccdd.',
  '..dccccddd..',
  '...dddddd...'
]

/** La boya de SeaStore, recta. De ella cuelga el cable del menú. */
function boya() {
  const l = new Lienzo(20, 19)
  l.sprite(4, 6, CASCO, { c: C.coral2, C: C.coral3, d: C.coral1 })
  for (let x = 5; x < 15; x++) for (const y of [9, 10]) if (l.color(x, y) !== undefined) l.punto(x, y, C.blanco)
  l.rect(9, 4, 2, 2, C.blanco)
  return l
}

const ALTO_FONDO = 190
const loma = (l, base, amplitud, fase, color) => {
  for (let x = 0; x < ANCHO_MENU; x++) {
    const y = Math.round(l.alto - base - amplitud * Math.sin((x / ANCHO_MENU) * Math.PI * 2 + fase) - 2 * Math.sin(x / 7 + fase))
    l.rect(x, y, 1, l.alto - y, color)
  }
}

export function menuFondo() {
  const l = new Lienzo(ANCHO_MENU, ALTO_FONDO, C.panel)
  l.trama(0, 0, ANCHO_MENU, ALTO_FONDO, C.agua1, (_x, y) => y / 90)
  l.trama(0, 70, ANCHO_MENU, ALTO_FONDO - 70, C.fondo, (_x, y) => (y - 70) / 90)
  loma(l, 36, 9, 2.4, C.agua1)
  loma(l, 24, 7, 0.6, C.panel)
  const r = azar(7)
  for (const [x, alto, tono] of [[14, 46, 0], [21, 34, 1], [28, 24, 0], [101, 40, 1], [108, 58, 0], [114, 30, 1]])
    alga(l, x, ALTO_FONDO - 10, alto, tono, r() * 6)
  l.pegar(suelo(), 0, ALTO_FONDO - 40)
  return l
}

/** Cinta de alga: ancha abajo, fina en la punta y con el canto iluminado. */
function alga(l, x, base, alto, tono, fase) {
  const [oscuro, claro] = tono ? [C.verde0, C.verde1] : [C.agua3, C.verde0]
  for (let i = 0; i < alto; i++) {
    const curva = Math.sin(i / 6 + fase)
    const ancho = Math.max(1, Math.round((1 - i / alto) * 2 + 1.6 + Math.sin(i / 3 + fase) * 0.7))
    const x0 = x + Math.round(curva * Math.min(3, i / 6))
    l.rect(x0, base - i, ancho, 1, oscuro)
    l.punto(curva > 0 ? x0 : x0 + ancho - 1, base - i, claro)
  }
}

/** Lo que va delante de las algas: ancla medio enterrada, arena y estrella de mar. */
function suelo() {
  const l = new Lienzo(ANCHO_MENU, 40)
  l.sprite(46, 3, ANCLA, { n: C.agua6, m: C.agua5, o: C.agua4 })
  loma(l, 13, 3, 4, C.agua3)
  const arena = new Lienzo(ANCHO_MENU, ALTO_FONDO)
  arena.trama(0, ALTO_FONDO - 18, ANCHO_MENU, 18, C.panel, (_x, y) => (y - (ALTO_FONDO - 14)) / 12)
  l.pegar(arena.recorte(0, ALTO_FONDO - 40, ANCHO_MENU, 40), 0, 0)
  l.sprite(82, 23, ['...c...', '..ccc..', 'cccCccc', '.cCccd.', '.ccdcc.', '.c...d.'], { c: C.coral2, C: C.coral3, d: C.coral1 })
  return l
}

const ANCLA = [
  '..........nnnn...........',
  '.........nn..on..........',
  '.........n....o..........',
  '.........nn..oo..........',
  '..........nnoo...........',
  '.....nnnnnnnnoooooo......',
  '.....oooooonooooooo......',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '...........nmo...........',
  '.n.........nmo.........o.',
  'nnn........nmo........ooo',
  'nmnn.......nmo.......oooo',
  '.nmn.......nmo.......moo.',
  '.nnmn......nmo......moo..',
  '..nnmmn....nmo....nmoo...',
  '...nnmmmmnnnmonnmmmoo....',
  '.....nnmmmmmmmmmmoo......',
  '.......nnnmmmmooo........',
  '..........nooo...........'
]

// --- Paradas del cable: una por cálculo. La elegida está encendida ---------------------------------

export function parada() {
  const l = new Lienzo(24, 24)
  l.elipse(11.5, 11.5, 11, 11, C.agua5)
  l.elipse(11.5, 11.5, 10, 10, C.fondo)
  l.trama(0, 0, 24, 24, C.agua4, (x, y) => (l.color(x, y) === C.agua5 && x + y > 26 ? 1 : 0))
  return l
}

export function paradaEncendida() {
  const l = new Lienzo(24, 24)
  l.elipse(11.5, 11.5, 11, 11, ORO[2])
  l.elipse(11.5, 11.5, 10, 10, C.fondo)
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if (l.color(x, y) === ORO[2]) l.punto(x, y, x + y > 28 ? ORO[1] : x + y < 13 ? ORO[3] : ORO[2])
  return l
}

/** Haz de luz que sale de la parada encendida hacia el nombre del cálculo. */
export function paradaLuz() {
  const l = new Lienzo(78, 28)
  l.trama(0, 0, 78, 28, ORO[0], (x, y) => (Math.abs(y - 13.5) > 5 + x * 0.12 ? 0 : 1.05 - x / 78))
  return l
}

// --- Pantalla del resultado: el agua sobre la que se enciende el número ------------------------------

const ANCHO_PANTALLA = 240
const ALTO_PANTALLA = 22

/** Se repite en horizontal. */
export function pantallaAgua() {
  const l = new Lienzo(ANCHO_PANTALLA, ALTO_PANTALLA, C.agua1)
  l.rect(0, 0, ANCHO_PANTALLA, 1, C.agua4)
  const r = azar(23)
  for (let y = 4, paso = 3; y < ALTO_PANTALLA - 1; y += paso, paso++) {
    const largo = 5 + y / 2
    for (let x = r() * 20; x < ANCHO_PANTALLA - largo; x += largo + 14 + r() * 34)
      l.rect(Math.round(x), y, Math.round(largo), 1, r() < 0.4 ? C.agua4 : C.agua3)
  }
  return l
}

/** La luz del número en el agua: rayas sueltas, más abiertas y apagadas cuanto más lejos. */
export function pantallaReflejo() {
  const l = new Lienzo(120, ALTO_PANTALLA)
  const r = azar(41)
  for (let y = 2; y < ALTO_PANTALLA - 1; y += 2) {
    const abre = 26 + y * 0.9
    for (let i = 0; i < 5; i++) {
      const largo = 6 + r() * 14
      const x = 60 + (r() - 0.5) * 2 * abre - largo / 2
      const cerca = 1 - y / ALTO_PANTALLA
      l.rect(Math.round(x), y, Math.round(largo), 1, r() < cerca * 0.6 ? ORO[2] : r() < 0.35 + cerca * 0.4 ? ORO[1] : ORO[0])
    }
  }
  return l
}

/** Marco remachado de SeaStore, para `border-image`: se corta a 6 píxeles de cada lado. */
export function marco() {
  const l = new Lienzo(18, 18, C.agua4)
  l.rect(1, 1, 16, 16, C.agua5)
  l.rect(2, 2, 15, 15, C.agua4)
  l.rect(2, 2, 14, 14, C.agua3)
  l.rect(4, 4, 10, 10, C.noche)
  l.rect(5, 5, 8, 8, undefined)
  for (const [x, y] of [[0, 0], [17, 0], [0, 17], [17, 17]]) {
    const [dx, dy] = [x ? -1 : 1, y ? -1 : 1]
    for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) l.punto(x + i * dx, y + j * dy, undefined)
    l.punto(x + dx, y + dy, C.agua4)
    l.punto(x + 5 * dx, y + 5 * dy, C.noche)
    // Remache
    l.rect(x ? 13 : 3, y ? 13 : 3, 2, 2, C.agua6)
  }
  return l
}
