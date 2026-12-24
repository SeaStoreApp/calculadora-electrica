// `npm run comprobar`: lanza a la vez las tres comprobaciones y termina con error si falla alguna.
import { spawn } from 'node:child_process'

const comprobaciones = [
  { nombre: 'Tipos', script: 'tipos' },
  { nombre: 'Lint y límites', script: 'lint' },
  { nombre: 'Pruebas', script: 'pruebas' }
]

function ejecutar({ nombre, script }) {
  return new Promise((resolver) => {
    // En Windows npm es un .cmd y solo se puede lanzar a través de la consola.
    const proceso = spawn(`npm run --silent ${script}`, { shell: true, env: { ...process.env, NO_COLOR: '1' } })
    let salida = ''
    proceso.stdout.on('data', (trozo) => (salida += trozo))
    proceso.stderr.on('data', (trozo) => (salida += trozo))
    proceso.on('error', (error) => resolver({ nombre, bien: false, salida: String(error) }))
    proceso.on('close', (codigo) => resolver({ nombre, bien: codigo === 0, salida }))
  })
}

const resultados = await Promise.all(comprobaciones.map(ejecutar))

for (const { nombre, bien } of resultados) console.log(`${bien ? 'BIEN ' : 'FALLA'}  ${nombre}`)
for (const { nombre, bien, salida } of resultados) if (!bien) console.log(`\n--- ${nombre} ---\n${salida.trim()}`)

process.exitCode = resultados.every(({ bien }) => bien) ? 0 : 1
