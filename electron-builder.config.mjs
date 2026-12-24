// Cómo se hace el paquete de Windows (`npm run paquete`).
//
// Quién firma y el nombre reservado en la Microsoft Store son datos de la cuenta: no se escriben aquí, se
// ponen como secretos en GitHub. Sin ellos sale un paquete de prueba, que la Store no admitiría.
const DATOS = { TIENDA_IDENTIDAD: 'Prueba.CalculadoraElectrica', TIENDA_FIRMA: 'CN=Prueba', TIENDA_EDITOR: 'Prueba' }

const dados = Object.keys(DATOS).filter((nombre) => process.env[nombre])
if ((dados.length > 0 || process.env.PAQUETE_PARA_LA_STORE) && dados.length < Object.keys(DATOS).length)
  throw new Error(`Faltan datos de la Microsoft Store. Están: ${dados.join(', ') || 'ninguno'}`)
const [identidad, firma, editor] = Object.entries(DATOS).map(([nombre, prueba]) => process.env[nombre] || prueba)

const licencia = (de, a) => ({ from: de, to: `licencias/${a}.txt` })

/** @type {import('electron-builder').Configuration} */
export default {
  appId: 'seastore.calculadora-electrica',
  copyright: `© ${editor}`,
  // El editor que Windows enseña en las propiedades del programa
  extraMetadata: { author: { name: editor } },
  directories: { output: 'dist', buildResources: 'recursos' },

  // Todo lo de `dependencies` ya va dentro de `out`, y lo demás es para desarrollar
  files: ['out/**', 'recursos/icono.ico', '!node_modules'],
  extraFiles: [
    licencia('src/renderer/tema/letras/inter-LICENCIA.txt', 'inter'),
    licencia('src/renderer/tema/letras/jersey-LICENCIA.txt', 'jersey'),
    licencia('node_modules/react/LICENSE', 'react'),
    licencia('node_modules/decimal.js/LICENCE.md', 'decimal.js')
  ],
  npmRebuild: false,

  // Lo que Electron trae para desarrollar y permitiría colar otro código en la app
  electronFuses: {
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    enableNodeCliInspectArguments: false,
    enableEmbeddedAsarIntegrityValidation: true,
    onlyLoadAppFromAsar: true,
    grantFileProtocolExtraPrivileges: false
  },

  // Con él sabrá SeaStore si la app está instalada y la abrirá. No es el `calculadora://` de sus páginas, que
  // solo existe dentro de la ventana, y la app no mira nada de lo que venga detrás.
  protocols: { name: 'Calculadora eléctrica', schemes: ['seastore-calculadora'] },

  // Herramientas de Microsoft de 2024. Las de por defecto son más antiguas y aquí se descomprimen con errores.
  toolsets: { winCodeSign: '1.1.0' },
  win: { target: { target: 'appx', arch: 'x64' }, icon: 'recursos/icono.ico' },
  // El destino `appx` crea el mismo formato que MSIX. El destino `msix` solo está en la versión 27, en pruebas.
  appx: {
    artifactName: 'calculadora-electrica-${version}.msix',
    applicationId: 'CalculadoraElectrica',
    identityName: identidad,
    publisher: firma,
    publisherDisplayName: editor,
    languages: ['es-ES'],
    backgroundColor: '#0b1622',
    minVersion: '10.0.17763.0',
    maxVersionTested: '10.0.26100.0'
  },
  publish: null
}
