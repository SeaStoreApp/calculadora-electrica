// Segundo método de /comprobar-calculo: resuelve el caso solo con números enteros y lo compara con el motor.
// No comparte nada con él, ni siquiera la tabla de unidades: si uno se equivoca, el otro no lo repite.
import { resolve } from 'node:path'
import { runnerImport } from 'vite'

const raiz = resolve(import.meta.dirname, '../../..')
const { module: motor } = await runnerImport(resolve(raiz, 'src/motor/index.ts'), { root: raiz, configFile: false, logLevel: 'error' })

// Cada unidad, como fracción [arriba, abajo] de la unidad de la fórmula.
const UNIDADES = {
  V: { V: [1n, 1n], kV: [1000n, 1n] },
  R: { Ω: [1n, 1n], kΩ: [1000n, 1n], MΩ: [1000000n, 1n] },
  I: { A: [1n, 1n], mA: [1n, 1000n] },
  P: { W: [1n, 1000n], kW: [1n, 1n] },
  t: { min: [1n, 60n], h: [1n, 1n], días: [24n, 1n] },
  E: { kWh: [1n, 1n], Wh: [1n, 1000n] },
  precio: { '€/kWh': [1n, 1n] },
  cosfi: { '': [1n, 1n] }
}

const por = ([a, b], [c, d]) => [a * c, b * d]
const entre = ([a, b], [c, d]) => [a * d, b * c]

// Las potencias van en kW, así que en monofásica y trifásica hay que multiplicar por 1000 para tener W.
const enVatios = (P) => por(P, [1000n, 1n])

// `raizDe` divide el resultado entre su raíz. Las claves de `datos` del motor llevan su nombre completo.
const CALCULOS = {
  intensidad: { da: 'I', datos: ['V', 'R'], motor: 'calcularIntensidad', hacer: ({ V, R }) => entre(V, R) },
  tension: { da: 'V', datos: ['I', 'R'], motor: 'calcularTension', hacer: ({ I, R }) => por(I, R) },
  resistencia: { da: 'R', datos: ['V', 'I'], motor: 'calcularResistencia', hacer: ({ V, I }) => entre(V, I) },
  monofasica: { da: 'I', datos: ['P', 'V', 'cosfi'], motor: 'calcularMonofasica', hacer: ({ P, V, cosfi }) => entre(enVatios(P), por(V, cosfi)) },
  trifasica: { da: 'I', datos: ['P', 'V', 'cosfi'], motor: 'calcularTrifasica', raizDe: 3n, hacer: ({ P, V, cosfi }) => entre(enVatios(P), por(V, cosfi)) },
  consumo: { da: 'E', datos: ['P', 't', 'precio'], motor: 'calcularConsumo', hacer: ({ P, t }) => por(P, t) }
}
const NOMBRES = { V: 'tension', R: 'resistencia', I: 'intensidad', P: 'potencia', t: 'tiempo', precio: 'precio', cosfi: 'cosFi' }

/** Parte entera de la raíz cuadrada, por el método de Newton. */
function raizEntera(n) {
  if (n < 2n) return n
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2))
  for (;;) {
    const siguiente = (x + n / x) >> 1n
    if (siguiente >= x) return x
    x = siguiente
  }
}

/** Escribe √(a²/(b²·raizDe)) redondeado según el apartado 3 de la especificación, sin hacer ninguna división con decimales. */
function redondear([a, b], raizDe, dinero) {
  const arriba = a * a
  const abajo = b * b * raizDe
  if (a === 0n) return dinero ? '= 0,00' : '= 0'
  if (dinero && arriba * 10000n < abajo) return '< 0,01'

  let decimales = 2
  if (!dinero && arriba < abajo) {
    decimales = 3
    while (arriba * 100n ** BigInt(decimales) < abajo * 10000n) decimales++
  }
  const escala = 100n ** BigInt(decimales)
  // El doble del número, sin decimales; al sumar 1 y partir por la mitad, los 5 suben.
  const redondeado = (raizEntera((4n * escala * arriba) / abajo) + 1n) / 2n
  const exacto = redondeado * redondeado * abajo === arriba * escala
  const cifras = redondeado.toString().padStart(decimales + 1, '0')
  const texto = `${cifras.slice(0, -decimales)},${cifras.slice(-decimales)}`
  return `${exacto ? '=' : '≈'} ${dinero ? texto : texto.replace(/,?0+$/, '')}`
}

const aFraccion = (numero) => {
  const [entera, decimal = ''] = numero.split(',')
  return [BigInt(entera + decimal), 10n ** BigInt(decimal.length)]
}

/** Resuelve un caso por los dos caminos. `datos` es { V: ['230', 'V'], … }. */
function resolver(nombre, datos, en) {
  const { da, datos: pide, hacer, raizDe = 1n, motor: funcion } = CALCULOS[nombre]

  const fracciones = Object.fromEntries(pide.map((d) => [d, por(aFraccion(datos[d][0]), UNIDADES[d][datos[d][1]])]))
  const valor = hacer(fracciones)
  const segundo = [`${redondear(entre(valor, UNIDADES[da][en]), raizDe, false)} ${en}`]
  if (nombre === 'consumo') segundo.push(`${redondear(por(valor, fracciones.precio), 1n, true)} €`)

  const paraElMotor = Object.fromEntries(
    pide.map((d) => {
      const lectura = motor.leerNumero(datos[d][0])
      if (lectura.tipo !== 'numero') throw new Error(`El motor no lee «${datos[d][0]}» como un número: ${lectura.tipo}`)
      return [NOMBRES[d], d === 'cosfi' ? lectura.valor : { valor: lectura.valor, unidad: datos[d][1] }]
    })
  )
  const respuesta = motor[funcion](paraElMotor, en)
  if (respuesta.tipo !== 'resultado') return { segundo, delMotor: [JSON.stringify(respuesta.avisos)], desarrollo: [] }
  const partes = nombre === 'consumo' ? [respuesta.resultado.energia, respuesta.resultado.coste] : [respuesta.resultado]
  return {
    segundo,
    delMotor: partes.map(({ mostrado, unidad }) => `${mostrado.signo} ${mostrado.numero} ${unidad}`),
    desarrollo: partes.flatMap((p) => [p.formula, ...p.conversiones, p.sustituida, ...p.finales])
  }
}

function contrastarUno(nombre, argumentos) {
  if (!CALCULOS[nombre]) throw new Error(`Cálculo desconocido: ${nombre}. Hay: ${Object.keys(CALCULOS).join(', ')} y limites`)
  const dados = Object.fromEntries(argumentos.map((a) => a.split('=')))
  const datos = {}
  for (const d of CALCULOS[nombre].datos) {
    const [, numero, unidad] = /^(\d+(?:,\d+)?)\s*(.*)$/.exec(dados[d] ?? '') ?? []
    if (!numero || !UNIDADES[d][unidad]) throw new Error(`Falta ${d} o está mal escrito. Unidades: ${Object.keys(UNIDADES[d]).join(', ')}`)
    datos[d] = [numero, unidad]
  }
  const salidas = Object.keys(UNIDADES[CALCULOS[nombre].da])
  if (!salidas.includes(dados.en)) throw new Error(`Falta en=, la unidad del resultado: ${salidas.join(', ')}`)

  const { segundo, delMotor, desarrollo } = resolver(nombre, datos, dados.en)
  console.log(desarrollo.join('\n'))
  segundo.forEach((esperado, i) => {
    const bien = esperado === delMotor[i]
    console.log(`${bien ? 'COINCIDE' : 'DIFIERE '}  motor: ${delMotor[i]}   segundo método: ${esperado}`)
    if (!bien) process.exitCode = 1
  })
}

// Siempre los mismos casos, para que un fallo se pueda repetir.
let semilla = 20261224
const azar = (hasta) => {
  semilla = (semilla * 1103515245 + 12345) % 2147483648
  return Math.floor((semilla / 2147483648) * hasta)
}
const elegir = (lista) => lista[azar(lista.length)]

function contrastarLimites() {
  const saltos = ['0,9994', '0,9995', '0,9999', '1', '1,0049', '1,005', '0,0099', '0,01', '0,0149', '0,015', '0,9949', '0,995', '2,675', '0,285', '0,09995', '1234,565']
  const comunes = ['3', '7', '46', '230', '400', '0,8', '0,9', '0,15', '1', '0,0013', '1500,25', '20', '90']
  // «Una pizca menos»: 1,005 → 1,0049999…
  const pizcaMenos = (n) => {
    const [arriba, abajo] = aFraccion(n)
    const largo = 5 + azar(40)
    const cifras = (arriba * 10n ** BigInt(largo) - 1n).toString()
    const decimales = abajo.toString().length - 1 + largo
    const lleno = cifras.padStart(decimales + 1, '0')
    return `${lleno.slice(0, -decimales)},${lleno.slice(-decimales)}`
  }
  const multiplicar = (n, veces) => {
    const [arriba, abajo] = aFraccion(n)
    const decimales = abajo.toString().length - 1
    const cifras = (arriba * veces).toString().padStart(decimales + 1, '0')
    return decimales ? `${cifras.slice(0, -decimales)},${cifras.slice(-decimales)}` : cifras
  }

  let casos = 0
  const vistos = { '=': 0, '≈': 0, '<': 0 }
  const fallos = []
  for (const [nombre, { datos: pide, da }] of Object.entries(CALCULOS))
    for (let i = 0; i < 1500; i++) {
      // El primer dato se elige para que el resultado caiga en un salto o a una pizca de él.
      const divisor = elegir([1n, 3n, 7n, 46n, 60n, 230n])
      const salto = multiplicar(elegir(saltos), divisor)
      const datos = {}
      pide.forEach((d, orden) => {
        const numero =
          d === 'cosfi' ? elegir(['1', '0,9', '0,8', '0,85', '0,333']) : orden === 0 ? elegir([salto, pizcaMenos(salto)]) : elegir([divisor.toString(), ...comunes])
        datos[d] = [numero, elegir(Object.keys(UNIDADES[d]))]
      })
      const en = elegir(Object.keys(UNIDADES[da]))
      const { segundo, delMotor } = resolver(nombre, datos, en)
      casos++
      for (const texto of segundo) vistos[texto[0]]++
      if (segundo.join() !== delMotor.join()) fallos.push({ nombre, datos, en, segundo, delMotor })
    }

  console.log(`${casos} casos: ${casos - fallos.length} coinciden y ${fallos.length} difieren`)
  console.log(`Resultados exactos: ${vistos['=']}. Redondeados: ${vistos['≈']}. Menos de un céntimo: ${vistos['<']}`)
  for (const fallo of fallos.slice(0, 5)) console.log(JSON.stringify(fallo))
  if (fallos.length > 0) process.exitCode = 1
}

const [que, ...resto] = process.argv.slice(2)
try {
  if (que === 'limites') contrastarLimites()
  else contrastarUno(que, resto)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
