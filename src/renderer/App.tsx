import estilos from './App.module.css'
import { textos } from './textos'

export function App() {
  return (
    <>
      <div className={estilos.barra} />
      <main className={estilos.contenido}>
        <h1 className={estilos.nombre}>{textos.nombre}</h1>
        <p>{textos.enObras}</p>
      </main>
    </>
  )
}
