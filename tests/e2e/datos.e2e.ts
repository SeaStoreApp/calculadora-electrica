import { expect, test } from '@playwright/test'
import { abrirApp } from './abrir'

test('no guarda nada: lo que quede en la página desaparece al cerrar', async ({}, info) => {
  const escribir = () => (localStorage.setItem('dato', '230'), (document.cookie = 'dato=230'), localStorage.length)
  const primera = await abrirApp(info)
  expect(await primera.pagina.evaluate(escribir)).toBe(1)
  await primera.app.close()

  // Con la misma carpeta de datos que antes, como al volver a abrirla en el mismo ordenador.
  const segunda = await abrirApp(info)
  const queda = await segunda.pagina.evaluate(() => [localStorage.length, document.cookie])
  await segunda.app.close()
  expect(queda).toEqual([0, ''])
})

test('las letras van dentro de la app y nada choca con la CSP', async ({}, info) => {
  const abierta = await abrirApp(info)
  const cargadas = await abierta.pagina.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family.replaceAll('"', ''))
  })
  await abierta.app.close()
  expect(cargadas).toEqual(expect.arrayContaining(['Jersey 15', 'Inter']))
  expect(abierta.fallos).toEqual([])
})
