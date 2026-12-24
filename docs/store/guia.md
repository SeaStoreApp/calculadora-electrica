# Subir la Calculadora a la Microsoft Store en privado

Paso a paso, para quien lleva el proyecto. Los textos se copian de [ficha.md](ficha.md). La web de Microsoft sale en español o en inglés, según la cuenta, y puede cambiar: si algo no coincide con lo que pone aquí, **para y pregunta antes de seguir**.

> **Lo más importante:** en «Audience» hay que elegir **Private audience**. Viene marcada «Public audience» y, si se envía así una sola vez, [ya no se puede volver a privado](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/visibility-options).

## Antes de empezar

- [ ] Los textos, las capturas y la [página de privacidad](../privacidad.md) están aprobados.
- [ ] Esta rama está unida a `main`. Hasta entonces, la dirección de la página de privacidad no funciona.

## 1. Dar a GitHub los tres datos de la cuenta

Son tres, y GitHub los guarda ocultos. No los pegues en un chat ni en un archivo.

1. En la [web de Microsoft](https://partner.microsoft.com/dashboard), abre «Calculadora eléctrica» y busca **Product identity**. Déjala abierta.
2. En otra pestaña, abre los [secretos del repositorio](https://github.com/SeaStoreApp/calculadora-electrica/settings/secrets/actions).
3. Pulsa **New repository secret**, rellena las dos casillas y pulsa **Add secret**. Hazlo tres veces:

| Name (tal cual) | Secret: copia de Product identity |
|---|---|
| `TIENDA_IDENTIDAD` | Package/Identity/Name |
| `TIENDA_FIRMA` | Package/Identity/Publisher. Empieza por `CN=`, que también se copia |
| `TIENDA_EDITOR` | Package/Properties/PublisherDisplayName |

Usa el botón de copiar. Tienen que ir letra por letra, sin espacios delante ni detrás.

## 2. Crear el paquete definitivo

1. Abre la [tarea Paquete](https://github.com/SeaStoreApp/calculadora-electrica/actions/workflows/paquete.yml).
2. Pulsa **Run workflow**, deja `main` y pulsa el botón verde **Run workflow**.
3. Espera unos dos minutos, hasta que salga en verde. Si sale en rojo, para y avisa.
4. Entra en ella y, abajo, en **Artifacts**, descarga **paquete**.
5. En cuanto lo tengas, bórralo de GitHub con el icono de la papelera de esa misma línea. El repositorio es público y ese archivo lleva tu nombre de editor. Si se te olvida, se borra solo al día siguiente.
6. Haz clic derecho en el archivo descargado y elige **Extraer todo**. Dentro está `calculadora-electrica-1.0.0.msix`.
7. **Para y avisa.** Antes de subirlo hay que analizarlo con Defender y repasar los avisos de `npm audit`.

No lo abras para instalarlo: todavía no lleva la firma de Microsoft y Windows no lo dejará.

## 3. Decir quién puede verla

1. En la web de Microsoft: menú izquierdo, **Engage → Customer groups → Create new group**.
2. Ponle un nombre, por ejemplo `Pruebas`. Después no se puede cambiar ni borrar.
3. Deja marcado **Known user group**.
4. Escribe el correo de la cuenta de Microsoft con la que entras en la Microsoft Store de tu PC. Tiene que ser una cuenta personal, no de trabajo ni de clase.
5. Pulsa **Save**.

Para ver qué cuenta es: abre la Microsoft Store en el PC y pulsa tu foto, arriba a la derecha.

## 4. Rellenar el envío

En «Calculadora eléctrica», pulsa **Start submission**. Puedes guardar cada página y seguir otro día.

### Pricing and availability

| Campo | Qué poner |
|---|---|
| Markets | Como viene |
| **Audience** | **Private audience**, y el grupo `Pruebas` |
| Make this product public on | **Sin marcar.** La haría pública sola ese día |
| Discoverability | Como viene |
| Schedule | Como viene |
| Base price | **Free**. En español: divisa «EUR - España» y precio 0 |
| Free trial | No free trial |

### Properties

Copia la tabla «Propiedades» de [ficha.md](ficha.md). Después de subir el paquete, Microsoft marca sola la pregunta de los datos personales en «Yes», por el permiso `runFullTrust`. Vuelve entonces a esta página y pon la dirección de la página de privacidad.

### Age ratings

Contesta el cuestionario con la lista de [ficha.md](ficha.md). Hay que responder la verdad, y Microsoft comparte tu nombre de editor y tu correo con la organización que pone las edades (IARC). Si una pregunta no está clara, para y pregunta.

### Packages

1. Arrastra `calculadora-electrica-1.0.0.msix` y espera a que lo revise.
2. Si sale un **error**, para y avisa. Un **aviso** sobre `runFullTrust` es normal.
3. Comprueba que está marcado **Windows 10/11 Desktop**.

### Store listings

Abre **Spanish** y copia la ficha. Las capturas están en `docs/store/capturas` y el icono es `recursos/ficha-store.png`. Si aparece otro idioma en la lista, quítalo.

### Submission options

- **Publishing hold options:** como viene.
- **Restricted capabilities:** el texto en inglés de [ficha.md](ficha.md).
- **Notes for certification:** el otro texto en inglés. Va en otra página: menú izquierdo, **Additional testing info**, y se guarda arriba, con **Save description**.

## 5. Enviar

1. Vuelve a **Pricing and availability** y mira otra vez que pone **Private audience**.
2. Pulsa **Submit to the Store**.
3. Microsoft tarda [hasta tres días laborables](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/app-certification-process) y avisa por correo. Si la rechaza, el informe dice por qué: avisa y lo arreglamos.

## 6. Probarla en tu PC

1. En **Product identity**, copia la dirección para quien tiene permiso: «if your app is only visible to certain people (requires authentication)». La otra no funciona en privado.
2. Ábrela y pulsa **Open Microsoft Store app**: en el navegador no se ve. En la Store, entra con la cuenta del grupo e instálala.
3. Haz una captura si Windows enseña cualquier aviso.
4. Ábrela desde el menú Inicio, desconecta internet y calcula 230 V entre 46 Ω: tienen que salir 5 A.
5. Desinstálala desde el menú Inicio, con clic derecho.
6. Avisa de cómo ha ido. Con eso se da por terminada la parte 5b.
