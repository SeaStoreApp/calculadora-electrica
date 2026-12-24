import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { abrirApp } from './abrir'
import { manejar } from './pantalla'

interface Registro {
  constants: { logEventTypes: Record<string, number> }
  events: { type: number; params?: { host?: string } }[]
}

// En croata porque ningún Windows de prueba lo trae: es entonces cuando Electron baja de Google el diccionario
// de su corrector. En uno que ya tenga el idioma, la prueba pasaría aunque la app pudiera conectarse.
test('no se conecta a ningún sitio, ni siquiera por su cuenta', async ({}, info) => {
  const archivo = info.outputPath('red.json')
  const { app, pagina } = await abrirApp(info, {}, ['--lang=hr', `--log-net-log=${archivo}`])
  await manejar(pagina).campo('Tensión').pressSequentially('230')
  await pagina.waitForTimeout(4000)
  await app.close()

  const { constants, events } = JSON.parse(readFileSync(archivo, 'utf8')) as Registro
  const de = (tipo: string) => {
    expect(constants.logEventTypes, 'el registro de Chromium ha cambiado').toHaveProperty(tipo)
    return events.filter((evento) => evento.type === constants.logEventTypes[tipo])
  }
  expect(events.length).toBeGreaterThan(0)
  expect(de('HOST_RESOLVER_MANAGER_JOB').flatMap((evento) => evento.params?.host ?? [])).toEqual([])
  expect(de('TCP_CONNECT_ATTEMPT')).toEqual([])
  expect(de('UDP_BYTES_SENT')).toEqual([])
})
