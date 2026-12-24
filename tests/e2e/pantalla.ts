import type { Page } from '@playwright/test'

/** Lo que hace una persona con cualquiera de los cálculos: elegirlo, escribir, cambiar unidades y leer. */
export function manejar(pagina: Page) {
  const resultado = () => pagina.getByRole('status')
  const campo = (nombre: string) => pagina.getByRole('textbox', { name: nombre, exact: true })
  return {
    resultado,
    campo,
    /** Los resultados tal como los lee un lector de pantalla: una frase por cada uno. */
    cifras: () => resultado().locator('p > span:first-child'),
    ir: (calculo: string) => pagina.getByRole('navigation').getByRole('button', { name: calculo }).click(),
    unidad: (grupo: string, cual: string) =>
      pagina.getByRole('radiogroup', { name: grupo, exact: true }).getByRole('radio', { name: cual, exact: true }).check(),
    escribir: async (datos: Record<string, string>) => {
      for (const [nombre, texto] of Object.entries(datos)) await campo(nombre).fill(texto)
    }
  }
}
