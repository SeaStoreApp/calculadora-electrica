import { describe, expect, it } from 'vitest'
import { ejemplo as consumo } from '../../src/renderer/calculos/consumo/ejemplo'
import { resolver as resolverConsumo } from '../../src/renderer/calculos/consumo/resolver'
import { ejemplos as ohm } from '../../src/renderer/calculos/ohm/ejemplos'
import { DATOS as DATOS_OHM, resolver as resolverOhm } from '../../src/renderer/calculos/ohm/resolver'
import { ejemplos as potencia } from '../../src/renderer/calculos/potencia/ejemplos'
import { resolver as resolverPotencia } from '../../src/renderer/calculos/potencia/resolver'
import { textos } from '../../src/renderer/textos'

// Los resultados son los de la tabla del apartado 1 de docs/SPEC.md, no los que da el motor.
const casos = [
  ['intensidad', ohm.intensidad, resolverOhm(ohm.intensidad).resultado, '= 5 A'],
  ['tension', ohm.tension, resolverOhm(ohm.tension).resultado, '= 230 V'],
  ['resistencia', ohm.resistencia, resolverOhm(ohm.resistencia).resultado, '= 46 Ω'],
  ['monofasica', potencia.monofasica, resolverPotencia('monofasica', potencia.monofasica).resultado, '= 10 A'],
  ['trifasica', potencia.trifasica, resolverPotencia('trifasica', potencia.trifasica).resultado, '≈ 16,04 A'],
  ['consumo', consumo, resolverConsumo(consumo).resultado, '= 6 kWh y = 0,90 €']
] as const

it('hay un ejemplo por cálculo, y uno por cada forma de Ohm', () => {
  expect(casos.map(([nombre]) => nombre)).toEqual(Object.keys(textos.ejemplos))
  for (const magnitud of ['intensidad', 'tension', 'resistencia'] as const) {
    expect(ohm[magnitud].buscada).toBe(magnitud)
    // Lo que se busca queda sin escribir, y no hay ningún otro dato de más.
    const escritos = Object.entries(ohm[magnitud].escritos).filter(([, { texto }]) => texto !== '')
    expect(escritos.map(([dato]) => dato).sort()).toEqual([...DATOS_OHM[magnitud]].sort())
  }
})

describe.each(casos)('%s', (nombre, estado, resultado, esperado) => {
  const { situacion, explicacion } = textos.ejemplos[nombre]

  it('el motor da el resultado de la especificación', () => {
    const partes = resultado && 'energia' in resultado ? [resultado.energia, resultado.coste] : [resultado]
    expect(partes.map((parte) => `${parte?.mostrado.signo} ${parte?.mostrado.numero} ${parte?.unidad}`).join(' y ')).toBe(esperado)
  })

  it('la situación cuenta los mismos datos que rellena, con sus unidades', () => {
    const unidades: Partial<Record<string, string>> = estado.unidades
    const enElTexto = (dato: string, numero: string) => {
      if (dato === 'cosFi') return `cos φ es ${numero}`
      if (dato === 'tiempo') return `${numero} horas`
      if (dato === 'precio') return `${numero} € por cada kWh`
      return `${numero} ${unidades[dato]}`
    }
    for (const [dato, { texto }] of Object.entries(estado.escritos)) if (texto) expect(situacion).toContain(enElTexto(dato, texto))
  })

  it('el resultado no está escrito a mano: la explicación deja su hueco', () => {
    expect(explicacion.match(/\{\w+\}/g)).toEqual(nombre === 'consumo' ? ['{energia}', '{coste}'] : ['{resultado}'])
    for (const parte of esperado.split(' y ')) {
      const sinSigno = parte.slice(2)
      expect(` ${situacion} ${explicacion}`).not.toContain(` ${sinSigno}`)
    }
  })

  it('no dice que algo sea seguro ni habla de cables o protecciones', () => {
    expect(`${situacion} ${explicacion}`).not.toMatch(/segur|peligr|cable|secci[oó]n|protecci|protege|fusible|magnetot|diferencial|automátic|recomend/i)
  })
})
