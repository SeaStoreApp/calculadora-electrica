// Todas las imágenes que dibuja `npm run dibujos` y dónde va cada una.
import * as iconos from './iconos.mjs'
import * as mar from './mar.mjs'
import * as signos from './signos.mjs'

const componentes = {
  mar: mar.mar,
  marco: mar.marco,
  'menu-ohm': iconos.menuOhm,
  'menu-monofasica': iconos.menuMonofasica,
  'menu-trifasica': iconos.menuTrifasica,
  'menu-consumo': iconos.menuConsumo,
  'menu-superficie': mar.menuSuperficie,
  'menu-fondo': mar.menuFondo,
  parada: mar.parada,
  'parada-encendida': mar.paradaEncendida,
  'parada-luz': mar.paradaLuz,
  'pantalla-agua': mar.pantallaAgua,
  'pantalla-reflejo': mar.pantallaReflejo,
  ohmio: signos.ohmio,
  aproximado: signos.aproximado,
  fi: signos.fi
}

/** Cada archivo, con la función que devuelve su contenido. */
export const ARCHIVOS = Object.fromEntries(
  Object.entries(componentes).map(([nombre, dibujar]) => [`src/renderer/componentes/imagenes/${nombre}.png`, () => dibujar().png()])
)
