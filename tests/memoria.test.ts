import { expect, it } from 'vitest'
import { abrirEjemplo, cambiarDatos, cambiarVista, hayEscrito, volver, type Hoja } from '../src/renderer/componentes/memoria'

const propia: Hoja<string> = { estado: 'lo mío', esEjemplo: false }

it('volver deja lo de antes tal cual, aunque se hayan visto varios ejemplos', () => {
  const uno = abrirEjemplo(propia, 'ejemplo 1')
  expect(uno).toMatchObject({ estado: 'ejemplo 1', esEjemplo: true })
  const dos = abrirEjemplo(uno, 'ejemplo 2')
  expect(dos.estado).toBe('ejemplo 2')
  expect(volver(uno)).toBe(propia)
  expect(volver(dos)).toBe(propia)
})

it('al cambiar un dato deja de ser un ejemplo, y lo de antes se puede recuperar', () => {
  const cambiado = cambiarDatos(abrirEjemplo(propia, 'ejemplo'), 'ejemplo cambiado')
  expect(cambiado).toMatchObject({ estado: 'ejemplo cambiado', esEjemplo: false })
  expect(volver(cambiado)).toBe(propia)
})

it('ver el resultado en otra unidad no lo saca del ejemplo', () => {
  expect(cambiarVista(abrirEjemplo(propia, 'en A'), 'en mA')).toMatchObject({ estado: 'en mA', esEjemplo: true })
})

it('abrir otro ejemplo después de cambiar uno no pierde ni lo cambiado ni lo primero', () => {
  const cambiado = cambiarDatos(abrirEjemplo(propia, 'ejemplo'), 'ejemplo cambiado')
  const otro = abrirEjemplo(cambiado, 'ejemplo')
  expect(volver(otro)).toBe(cambiado)
  expect(volver(volver(otro))).toBe(propia)
})

it('sin ejemplo no hay nada a lo que volver', () => {
  expect(volver(propia)).toBe(propia)
})

it('cuenta como escrito cualquier texto, también el que no vale', () => {
  const con = (texto: string) => hayEscrito({ escritos: { a: { texto: '', escribiendo: false }, b: { texto, escribiendo: false } } })
  expect([con(''), con('5'), con('hola'), con('1.500')]).toEqual([false, true, true, true])
})
