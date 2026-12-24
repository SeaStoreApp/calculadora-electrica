import { cociente, escribirNumero, Exacto, type Numero } from './numeros'
import { mostrar, mostrarDinero, type Mostrado } from './redondeo'
import { equivalencia, type Magnitud, type Unidad } from './unidades'

export interface Dato<M extends Magnitud> {
  valor: Numero
  unidad: Unidad<M>
}

export type Aviso = 'negativo' | 'cero' | 'mayorQueUno'

/** O hay resultado o hay avisos, uno por cada dato imposible. Nunca las dos cosas. */
export type Respuesta<R> =
  | { tipo: 'resultado'; resultado: R }
  | { tipo: 'imposible'; avisos: { [dato: string]: Aviso } }

export interface Resultado {
  /** Sin redondear, en `unidad`. */
  valor: Numero
  unidad: string
  mostrado: Mostrado
  /** «I = P / (√3 · V · cos φ)» */
  formula: string
  /** Los datos que hubo que pasar a las unidades de la fórmula: «P = 10 kW = 10000 W». */
  conversiones: string[]
  /** La fórmula con los números: «I = 10000 W / (√3 · 400 V · 0,9)». */
  sustituida: string
  /** El resultado en la unidad de la fórmula y, si es otra, también en la elegida. */
  finales: string[]
}

type Datos = { [M in Exclude<Magnitud, 'energia'>]: Dato<M> } & { cosFi: Numero }

export function calcularIntensidad(
  datos: Pick<Datos, 'tension' | 'resistencia'>,
  unidad: Unidad<'intensidad'>
): Respuesta<Resultado> {
  return calcular(datos, () => {
    const V = termino('V', 'tension', datos.tension, 'V')
    const R = termino('R', 'resistencia', datos.resistencia, 'Ω')
    return resolver('I', 'intensidad', 'A', unidad, {
      formula: 'V / R',
      sustituida: `${V.texto} / ${R.texto}`,
      conversiones: [V, R],
      numerador: V.valor,
      denominador: R.valor
    })
  })
}

export function calcularTension(
  datos: Pick<Datos, 'intensidad' | 'resistencia'>,
  unidad: Unidad<'tension'>
): Respuesta<Resultado> {
  return calcular(datos, () => {
    const I = termino('I', 'intensidad', datos.intensidad, 'A')
    const R = termino('R', 'resistencia', datos.resistencia, 'Ω')
    return resolver('V', 'tension', 'V', unidad, {
      formula: 'I · R',
      sustituida: `${I.texto} · ${R.texto}`,
      conversiones: [I, R],
      numerador: I.valor.times(R.valor),
      denominador: new Exacto(1)
    })
  })
}

export function calcularResistencia(
  datos: Pick<Datos, 'tension' | 'intensidad'>,
  unidad: Unidad<'resistencia'>
): Respuesta<Resultado> {
  return calcular(datos, () => {
    const V = termino('V', 'tension', datos.tension, 'V')
    const I = termino('I', 'intensidad', datos.intensidad, 'A')
    return resolver('R', 'resistencia', 'Ω', unidad, {
      formula: 'V / I',
      sustituida: `${V.texto} / ${I.texto}`,
      conversiones: [V, I],
      numerador: V.valor,
      denominador: I.valor
    })
  })
}

type DatosDePotencia = Pick<Datos, 'potencia' | 'tension' | 'cosFi'>

export function calcularMonofasica(datos: DatosDePotencia, unidad: Unidad<'intensidad'>): Respuesta<Resultado> {
  return intensidadConPotencia(datos, unidad, { texto: '', raizDe: 1 })
}

/** `tension` es la tensión entre fases. */
export function calcularTrifasica(datos: DatosDePotencia, unidad: Unidad<'intensidad'>): Respuesta<Resultado> {
  return intensidadConPotencia(datos, unidad, { texto: '√3 · ', raizDe: 3 })
}

function intensidadConPotencia(
  datos: DatosDePotencia,
  unidad: Unidad<'intensidad'>,
  factor: { texto: string; raizDe: number }
): Respuesta<Resultado> {
  return calcular(datos, () => {
    const P = termino('P', 'potencia', datos.potencia, 'W')
    const V = termino('V', 'tension', datos.tension, 'V')
    return resolver('I', 'intensidad', 'A', unidad, {
      formula: `P / (${factor.texto}V · cos φ)`,
      sustituida: `${P.texto} / (${factor.texto}${V.texto} · ${escribirNumero(datos.cosFi)})`,
      conversiones: [P, V],
      numerador: P.valor,
      denominador: V.valor.times(datos.cosFi),
      raizDe: factor.raizDe
    })
  })
}

export function calcularConsumo(
  datos: Pick<Datos, 'potencia' | 'tiempo' | 'precio'>,
  unidad: Unidad<'energia'>
): Respuesta<{ energia: Resultado; coste: Resultado }> {
  return calcular(datos, () => {
    const P = termino('P', 'potencia', datos.potencia, 'kW')
    const t = enHoras(datos.tiempo)
    const porMinutos = P.valor.times(t.minutos)
    const energia = resolver('E', 'energia', 'kWh', unidad, {
      formula: 'P · t',
      sustituida: `${P.texto} · ${t.texto}`,
      conversiones: [P, t],
      numerador: porMinutos,
      denominador: new Exacto(60)
    })

    // El coste sale de los datos, no de la energía: así no arrastra su redondeo. Por lo mismo, la energía solo
    // se escribe en la fórmula si cabe entera.
    const { valor: precio, unidad: porKwh } = datos.precio
    const enKwh = cociente(porMinutos, new Exacto(60))
    const { signo, numero } = mostrar(enKwh)
    const E = signo === '=' ? `${numero} kWh` : `${P.texto} · ${t.texto}`
    const valor = cociente(porMinutos.times(precio), new Exacto(60))
    const mostrado = mostrarDinero(valor)
    const coste: Resultado = {
      valor,
      unidad: '€',
      mostrado,
      formula: 'coste = E · precio',
      conversiones: [],
      sustituida: `coste = ${E} · ${escribirNumero(precio)} ${porKwh}`,
      finales: [linea('coste', mostrado, '€')]
    }
    return { energia, coste }
  })
}

function calcular<R>(datos: Partial<Datos>, resolverDatos: () => R): Respuesta<R> {
  const avisos: { [dato: string]: Aviso } = {}
  for (const [nombre, dato] of Object.entries(datos)) {
    const aviso = revisar(nombre, 'unidad' in dato ? dato.valor : dato)
    if (aviso) avisos[nombre] = aviso
  }
  return Object.keys(avisos).length > 0
    ? { tipo: 'imposible', avisos }
    : { tipo: 'resultado', resultado: resolverDatos() }
}

const ADMITEN_CERO = ['potencia', 'tiempo', 'precio']

function revisar(nombre: string, valor: Numero): Aviso | null {
  if (valor.lt(0)) return 'negativo'
  if (valor.isZero() && !ADMITEN_CERO.includes(nombre)) return 'cero'
  if (nombre === 'cosFi' && valor.gt(1)) return 'mayorQueUno'
  return null
}

interface Termino {
  /** Cómo se escribe en la fórmula: «10000 W». */
  texto: string
  /** «P = 10 kW = 10000 W», o null si ya venía en la unidad de la fórmula. */
  conversion: string | null
}

/** Un dato pasado a la unidad que usa la fórmula. */
function termino<M extends Magnitud>(
  simbolo: string,
  magnitud: M,
  { valor, unidad }: Dato<M>,
  destino: Unidad<M>
): Termino & { valor: Numero } {
  const enBase = new Exacto(valor).times(equivalencia(magnitud, unidad))
  const convertido = cociente(enBase, new Exacto(equivalencia(magnitud, destino)))
  const texto = `${escribirNumero(convertido)} ${destino}`
  return {
    valor: new Exacto(convertido),
    texto,
    conversion: unidad === destino ? null : `${simbolo} = ${escribirNumero(valor)} ${unidad} = ${texto}`
  }
}

/** El tiempo se escribe en horas. Los minutos, como fracción, porque 20 min no son un número exacto de horas. */
function enHoras(tiempo: Dato<'tiempo'>): Termino & { minutos: Numero } {
  if (tiempo.unidad === 'min') {
    const minutos = escribirNumero(tiempo.valor)
    const texto = `${minutos}/60 h`
    return { minutos: new Exacto(tiempo.valor), texto, conversion: `t = ${minutos} min = ${texto}` }
  }
  const { valor, ...resto } = termino('t', 'tiempo', tiempo, 'h')
  return { ...resto, minutos: valor.times(60) }
}

interface Operacion {
  formula: string
  sustituida: string
  conversiones: Termino[]
  numerador: Numero
  denominador: Numero
  raizDe?: number
}

/** Hace la operación, que da el resultado en `deLaFormula`, y lo escribe también en la unidad elegida. */
function resolver<M extends Magnitud>(
  simbolo: string,
  magnitud: M,
  deLaFormula: Unidad<M>,
  elegida: Unidad<M>,
  { formula, sustituida, conversiones, numerador, denominador, raizDe }: Operacion
): Resultado {
  // Se divide una sola vez por unidad, desde los datos: pasar de una a otra un número ya cortado sumaría errores.
  const en = (unidad: Unidad<M>) => {
    const arriba = numerador.times(equivalencia(magnitud, deLaFormula))
    const abajo = denominador.times(equivalencia(magnitud, unidad))
    const valor = cociente(arriba, abajo, raizDe)
    return { valor, mostrado: mostrar(valor) }
  }
  const { valor, mostrado } = en(elegida)
  const finales = [linea(simbolo, mostrado, elegida)]
  if (elegida !== deLaFormula) finales.unshift(linea(simbolo, en(deLaFormula).mostrado, deLaFormula))

  return {
    valor,
    unidad: elegida,
    mostrado,
    formula: `${simbolo} = ${formula}`,
    conversiones: conversiones.flatMap(({ conversion }) => conversion ?? []),
    sustituida: `${simbolo} = ${sustituida}`,
    finales
  }
}

function linea(simbolo: string, { signo, numero }: Mostrado, unidad: string): string {
  return `${simbolo} ${signo} ${numero} ${unidad}`
}
