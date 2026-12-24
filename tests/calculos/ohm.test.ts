import { describe, expect, it } from 'vitest'
import { calcularIntensidad, calcularResistencia, calcularTension } from '../../src/motor'
import { alEmpezar, DATOS, resolver, type Estado, type Magnitud } from '../../src/renderer/calculos/ohm/resolver'
import { numero } from '../motor/numero'

/** Un estado con esos textos ya terminados de escribir. */
function estado(buscada: Magnitud, textos: Partial<Record<Magnitud, string>>, cambios: Partial<Estado> = {}): Estado {
  const escritos = { ...alEmpezar.escritos }
  for (const [magnitud, texto] of Object.entries(textos)) escritos[magnitud as Magnitud] = { texto, escribiendo: false }
  return { ...alEmpezar, buscada, escritos, ...cambios }
}

const escribiendo = (previo: Estado, magnitud: Magnitud, texto: string): Estado => ({
  ...previo,
  escritos: { ...previo.escritos, [magnitud]: { texto, escribiendo: true } }
})

describe('las tres formas dan justo lo que da el motor', () => {
  const V = { valor: numero('230'), unidad: 'V' } as const
  const R = { valor: numero('46'), unidad: 'Ω' } as const
  const I = { valor: numero('5'), unidad: 'A' } as const
  it.each([
    ['intensidad', { tension: '230', resistencia: '46' }, calcularIntensidad({ tension: V, resistencia: R }, 'A')],
    ['tension', { intensidad: '5', resistencia: '46' }, calcularTension({ intensidad: I, resistencia: R }, 'V')],
    ['resistencia', { tension: '230', intensidad: '5' }, calcularResistencia({ tension: V, intensidad: I }, 'Ω')]
  ] as const)('%s', (buscada, textos, respuesta) => {
    const { resultado } = resolver(estado(buscada, textos))
    // Como texto, con todos los decimales: cada división del motor crea su propia clase de número.
    expect(JSON.stringify({ tipo: 'resultado', resultado })).toBe(JSON.stringify(respuesta))
  })
})

it('al abrir se busca la intensidad y se piden los dos datos', () => {
  const { resultado, espera } = resolver(alEmpezar)
  expect(alEmpezar.buscada).toBe('intensidad')
  expect(resultado).toBeUndefined()
  expect(espera).toEqual({ tipo: 'escribe', magnitudes: ['tension', 'resistencia'] })
})

it('con un dato solo, pide el que falta', () => {
  expect(resolver(estado('intensidad', { tension: '230' })).espera).toEqual({ tipo: 'escribe', magnitudes: ['resistencia'] })
})

it('un dato imposible avisa aunque el otro esté vacío, sin acusar al que falta', () => {
  for (const buscada of ['intensidad', 'tension', 'resistencia'] as const)
    for (const dato of DATOS[buscada])
      for (const [texto, aviso] of [['0', 'cero'], ['-5', 'negativo'], ['hola', 'invalido'], ['1234567890123', 'largo']] as const) {
        const { situaciones, resultado, espera } = resolver(estado(buscada, { [dato]: texto }))
        expect(situaciones[dato]).toEqual({ tipo: 'aviso', aviso })
        expect(Object.values(situaciones).map(({ tipo }) => tipo).sort()).toEqual(['aviso', 'vacio'])
        expect(resultado).toBeUndefined()
        expect(espera).toEqual({ tipo: 'revisa', magnitudes: [dato] })
      }
})

it('mientras se escribe no avisa ni pregunta, pero tampoco da resultado', () => {
  const base = estado('intensidad', { resistencia: '46' })
  for (const texto of ['0', '-', '1.500', '1,2,', '1234567890123']) {
    const { situaciones, resultado, espera } = resolver(escribiendo(base, 'tension', texto))
    expect(situaciones.tension).toEqual({ tipo: 'escribiendo' })
    expect(resultado).toBeUndefined()
    expect(espera).toEqual({ tipo: 'termina', magnitudes: ['tension'] })
  }
})

it('un número que ya se entiende da resultado mientras se escribe', () => {
  expect(resolver(escribiendo(estado('intensidad', { resistencia: '46' }), 'tension', '230')).resultado?.mostrado).toEqual({ signo: '=', numero: '5' })
})

it('1.500 pregunta, y no hay resultado hasta que se responda', () => {
  const { situaciones, resultado, espera } = resolver(estado('intensidad', { tension: '1.500', resistencia: '46' }))
  expect(situaciones.tension).toEqual({ tipo: 'pregunta', opciones: [numero('1500'), numero('1,5')] })
  expect(resultado).toBeUndefined()
  expect(espera).toEqual({ tipo: 'responde', magnitudes: ['tension'] })
})

it('al cambiar lo que se busca, sigue lo que hace falta y el resultado no se copia como dato', () => {
  const antes = estado('intensidad', { tension: '230', resistencia: '46' })
  const { situaciones, resultado, espera } = resolver({ ...antes, buscada: 'tension' })
  expect(situaciones).toEqual({ intensidad: { tipo: 'vacio' }, resistencia: { tipo: 'numero', valor: numero('46') } })
  expect(resultado).toBeUndefined()
  expect(espera).toEqual({ tipo: 'escribe', magnitudes: ['intensidad'] })
})

it('la unidad del resultado no cambia la de un dato ya escrito', () => {
  const antes = estado('intensidad', { tension: '230', resistencia: '46', intensidad: '5' })
  const enMiliamperios: Estado = { ...antes, unidadesResultado: { ...antes.unidadesResultado, intensidad: 'mA' } }
  expect(resolver(enMiliamperios).resultado?.mostrado.numero).toBe('5000')
  // Los 5 que se escribieron eran amperios y lo siguen siendo.
  expect(resolver({ ...enMiliamperios, buscada: 'tension' }).resultado?.mostrado.numero).toBe('230')
})

it('las 12 cifras que caben se calculan, y una más avisa en vez de recortarse', () => {
  const con = (tension: string) => resolver(estado('intensidad', { tension, resistencia: '1' }))
  expect(con('123.456.789.012').resultado?.mostrado.numero).toBe('123456789012')
  expect(con('0,12345678901').resultado?.mostrado).toEqual({ signo: '≈', numero: '0,123' })
  expect(con('0,123456789012').situaciones.tension).toEqual({ tipo: 'aviso', aviso: 'largo' })
})
