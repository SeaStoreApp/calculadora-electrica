import { app, BrowserWindow, Menu, nativeTheme, screen, session } from 'electron'
import { join } from 'node:path'
import { medidaMinima } from './medidas'
import { registrarEsquema, servirPaginas } from './paginas'
import { esPaginaPropia, PAGINA_INICIAL } from './rutas'

// En desarrollo las páginas vienen del servidor de Vite; en la app compilada, de su propia carpeta.
const servidorDesarrollo = app.isPackaged ? undefined : process.env['ELECTRON_RENDERER_URL']
const paginaInicial = servidorDesarrollo ?? PAGINA_INICIAL

// Sin `persist:` delante, lo que guarde la página vive solo en la memoria y desaparece al cerrar.
const SESION = 'calculadora'

registrarEsquema()

// Sin esto, Windows tiñe de rojo y azul los cantos de las letras pixeladas.
app.commandLine.appendSwitch('disable-lcd-text')

app.on('web-contents-created', (_evento, contenido) => {
  contenido.on('will-navigate', (evento) => {
    if (!esPaginaPropia(evento.url, paginaInicial)) evento.preventDefault()
  })
  contenido.setWindowOpenHandler(() => ({ action: 'deny' }))
})

app.on('window-all-closed', () => app.quit())

// Sin `await` aquí: Electron no está lista hasta que este archivo termina de cargarse,
// así que esperarla en el nivel superior deja la app bloqueada sin ventana.
void app.whenReady().then(abrirVentana)

async function abrirVentana(): Promise<void> {
  const sesion = session.fromPartition(SESION)
  sesion.setPermissionRequestHandler((_contenido, _permiso, responder) => responder(false))
  sesion.setPermissionCheckHandler(() => false)
  servirPaginas(sesion, join(import.meta.dirname, '../renderer'))
  Menu.setApplicationMenu(null)
  nativeTheme.themeSource = 'dark'

  const ventana = new BrowserWindow({
    title: 'Calculadora eléctrica',
    icon: join(import.meta.dirname, '../../recursos/icono.png'),
    width: 1280,
    height: 720,
    ...medidaMinima(screen.getPrimaryDisplay().workAreaSize),
    // Los botones de Windows flotan sobre la interfaz. El alto es `--alto-barra` en tema.css.
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#00000000', symbolColor: 'white', height: 36 },
    show: false,
    webPreferences: {
      partition: SESION,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })
  ventana.once('ready-to-show', () => ventana.show())
  await ventana.loadURL(paginaInicial)
}
