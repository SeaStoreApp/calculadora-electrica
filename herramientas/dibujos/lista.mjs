// Todas las imágenes que dibuja `npm run dibujos` y dónde va cada una.
import { ficha, ico, PAQUETE } from './icono.mjs'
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
export const ARCHIVOS = {
  ...enCarpeta('src/renderer/componentes/imagenes', componentes),
  // `recursos/appx` es el nombre que busca electron-builder: todo lo que hay ahí entra en el paquete.
  ...enCarpeta('recursos/appx', PAQUETE),
  'recursos/icono.ico': ico,
  'recursos/ficha-store.png': () => ficha().png()
}

function enCarpeta(carpeta, dibujos) {
  return Object.fromEntries(
    Object.entries(dibujos).map(([nombre, dibujar]) => [`${carpeta}/${nombre}.png`, () => dibujar().png()])
  )
}
