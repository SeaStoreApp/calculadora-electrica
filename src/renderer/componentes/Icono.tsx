import estilos from './Icono.module.css'

/** Icono de 16×16 píxeles del dibujo, del color del texto que lo rodea. */
export function Icono({ nombre }: { nombre: 'ohm' | 'monofasica' | 'trifasica' | 'consumo' }) {
  return <span className={`${estilos.icono} ${estilos[nombre]}`} />
}
