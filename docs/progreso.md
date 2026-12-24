# Progreso de la Calculadora eléctrica

Aquí solo se apunta qué se ha hecho, qué queda y por qué se decidió cada cosa. Los requisitos están en [SPEC.md](SPEC.md).

## Estado

Es la fase 3 de SeaStore. Al acabar cada parte se para hasta que esté probada y aprobada.

| Parte | Contenido | Estado |
|---|---|---|
| 1 | Proyecto, protecciones y [traslado](traslado.md) | Terminada el 2026-12-24 |
| — | Cuenta de Microsoft y reserva del nombre | Terminada el 2026-12-24. El nombre ya está en uso: la app está en la Store, en privado |
| 2 | Motor de cálculo y los diez casos a mano | Terminada y aprobada el 2026-12-24 |
| 3 | Pantallas: primero Ohm (3a) y después las demás (3b) | Terminada y aprobada el 2026-12-24 |
| 4 | Ejemplos resueltos | Terminada y aprobada el 2026-12-24 |
| 5a | Paquete de Windows | Hecho, probado en el PC y en GitHub, y unido a `main` el 2026-12-24 |
| 5b | Microsoft Store en privado | Textos, capturas, privacidad y [guía](store/guia.md) preparados y aprobados el 2026-12-24. Enviada, aprobada por Microsoft y probada desde la Store ese mismo día. Falta abrirla sin internet |

## Decisiones y motivos

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-24 | La base se copia de SeaStore (commit `aa6ec0b`) en vez de compartirse | Un cambio hecho para la Tienda no puede alterar la Calculadora. Se revisa en la fase 7, con Canalizaciones |
| 2026-12-24 | No se guarda nada en el ordenador | Windows borra la carpeta de una app de la Store al desinstalarla. Sin datos, no hay nada que perder. A cambio, el precio del kWh se escribe cada vez |
| 2026-12-24 | Mar quieto, sin copiar las animaciones | Lo eligió quien lleva el proyecto |
| 2026-12-24 | Ohm calcula cualquiera de las tres magnitudes | Lo pidió quien lleva el proyecto |
| 2026-12-24 | `decimal.js` será la única librería del motor (parte 2) | Con los números normales de JavaScript, 0,285 se redondea a 0,28 en vez de a 0,29 |
| 2026-12-24 | En la Store, primero en privado | Es la única forma de instalarla en el PC sin rebajar su seguridad. Una vez pública, ya no se puede volver a privado |

## Parte 1

- **Primer commit:** la copia exacta de SeaStore. El segundo enseña todo lo que se cambió.
- **Fallos provocados:** un tipo mal, un límite saltado y una prueba rota. Los tres hacen que el hook termine con código 2, el que bloquea.
- **Que no guarda nada** se comprueba cerrando y abriendo la app con la misma carpeta de datos. Haciendo que guardara a propósito, la prueba falla.
- **GitHub:** `main` lleva la misma regla que en SeaStore. Un cambio roto a propósito salió en rojo y con el botón de unir desactivado.
- **Sin iniciar sesión, GitHub no enseña ese bloqueo:** describe la propuesta como «unstable», no como «blocked». Hay que mirar el botón en la web.
- **Hook, en una sesión abierta en esta carpeta:** con una prueba rota, Claude no pudo terminar el turno.
- **Permisos, en esa misma sesión:** leer `.env` y las claves se bloquea, también desde la consola. Quien lleva el proyecto vio los avisos de `git push` y de `tests/contrastados/`.
- **Icono de la ventana:** es el de 64×64 ampliado o reducido por Windows. Los tamaños pequeños dibujados aparte, y la prueba de que se usan, van en la parte 5. **Hecho en la 5a.**

## Parte 2

- **Las pruebas se escribieron antes que el motor.** Después se estropeó el motor de 18 formas: detectaron 15, y las otras 3 no cambiaban ningún resultado.
- **Segundo método:** `/comprobar-calculo` resuelve los casos solo con números enteros. Coincide con el motor en 9.000 casos puestos en los saltos del redondeo o a una pizca de ellos.
- **Cada resultado sale de los datos, no de otro resultado.** 1 kW durante 20 min a 0,045 €/kWh son 0,015 € justos, o sea 0,02 €. Cortando antes la energía saldría 0,01 €.
- **La precisión crece con lo que se escriba,** en vez de ser fija. Con una fija, un número bastante largo podría redondearse mal.
- **Los números se escriben sin separar los miles** (`10000 W`): con punto, `1.500` sería ambiguo también al leerlo.
- **Los minutos se escriben como fracción** (`20/60 h`), porque 0,333 h ya estaría redondeado.
- **Casos a mano:** llegaron 12, el 2026-12-24, con el motor ya guardado. En la primera comparación diferían tres: el 2 (230 A), el 5 (0,46 A) y el coste del 9 (0,324 €). Quien lleva el proyecto los repasó: el 2 pasó a 0,23 A, el 5 a 0,4577 A y el 9 se quedó igual. El motor no se ha tocado.
- **Los casos 5 y 9 se comparan con los decimales que llevan a mano,** más de los que enseña la app. Lo eligió quien lleva el proyecto: no cambia ni el caso ni el motor, y es más exigente. En los demás se exige lo mismo que en pantalla.

Para la parte 3:

- El motor no devuelve frases: `<` es «menos de», y cada dato imposible lleva un código. Los textos van en la interfaz.
- Hay que limitar cuántas cifras admite un campo. Con 100, el motor tarda 19 ms; con 1.000, más de un segundo.

## Parte 3a: pantalla de Ley de Ohm

- **Comprobado en la app compilada:** las tres formas con 230 V, 46 Ω y 5 A, los datos imposibles, la pregunta de 1.500, las unidades y el uso sin ratón. A 1280×720 y 1920×1080 cabe sin desplazarse y nada cambia de sitio.
- **En una ventana de 960×600** el resultado se ve entero, pero a veces hay que bajar para leer el final del desarrollo.
- **Los avisos esperan** a que se salga del campo, se pulse Intro o pasen 1,2 segundos sin teclear. Mientras tanto tampoco hay resultado.
- **Un campo admite 12 cifras.** Si hay más, avisa: recortarlas daría el resultado de otro número.
- **La respuesta a «1.500» se escribe en el campo,** como `1500` o `1,5`, y así ya no quedan dos formas de leerla.
- **La unidad del resultado se guarda aparte de la de los datos.** Si fuera la misma, ver un resultado en mA convertiría en mA unos amperios ya escritos.
- **Los otros tres cálculos** salen en el menú como «Próximamente» y no se pueden elegir. Se quita en la parte 3b.
- **Ni la letra pixelada ni Inter traen Ω y ≈.** En el resultado grande son dibujos; en el resto los pone Segoe UI, que está en todos los Windows.
- **Dibujos:** el mar, el marco y el menú salen del mismo código que en SeaStore, copiado. `npm run dibujos` los crea, y los aprobados no se sobrescriben.
- **Iconos del menú:** los cuatro, aprobados por quien lleva el proyecto el 2026-12-24.

## Parte 3b: monofásica, trifásica, y consumo y coste

- **Los 12 casos a mano, también desde la pantalla:** se escriben en los campos y se lee el resultado (`tests/e2e/contrastados.e2e.ts`). El 5 y el 9 se comparan ahí con lo que enseña la app, 0,458 A y 0,32 €; con todos sus decimales, en `tests/contrastados/`.
- **El molde de Ohm está ahora en `componentes/`** y lo usan las cuatro pantallas. Ohm no ha cambiado: 18 capturas de antes y de después, en tres tamaños, son idénticas.
- **Lo escrito lo guarda `App.tsx`,** y no cada pantalla. Por eso sigue ahí al volver. Monofásica y trifásica no comparten datos.
- **El aviso de la placa del motor no se quita al escribir:** es justo entonces cuando hace falta.
- **«menos de 0,01 €»** lo escribe la interfaz a partir del `<` del motor.
- **La φ de los rótulos es un dibujo,** como la Ω y el ≈, porque la letra pixelada no la trae.
- **Con tres datos se aprietan un poco los huecos** para que a 1280×720 quepa todo sin desplazarse. Con números de muchísimas cifras, la explicación puede obligar a bajar.
- **En una ventana de 960×600** el resultado se ve entero, pero hay que bajar para llegar al final del tercer dato y de la explicación.

## Parte 4: ejemplos resueltos

- **Los seis textos** los aprobó quien lleva el proyecto el 2026-12-24, en una tabla y antes de programarlos.
- **Dónde está cada cosa:** los datos, en el `ejemplos.ts` de cada cálculo (en consumo, `ejemplo.ts`); lo que cuentan, en los textos. El resultado no está escrito en ninguno: la explicación deja un hueco y lo rellena el motor.
- **Resultado esperado en las pruebas:** el de la tabla del apartado 1 de la especificación. Falta que quien lleva el proyecto confirme que esos resultados los resolvió a mano.
- **Deja de ser un ejemplo** al cambiar un número o la unidad de un dato. Ver el resultado en otra unidad no cambia los datos, así que sigue siéndolo.
- **En Ohm, elegir otra forma con un ejemplo abierto** abre el de esa forma. Si no, los números del ejemplo quedarían como si fueran propios.
- **«Volver a mis datos» recupera la pantalla entera,** también las unidades, un aviso o una pregunta a medias. Si no había nada escrito, el botón se llama «Quitar ejemplo».
- **La situación y la explicación van debajo de los datos y de los pasos.** Encima, los campos se moverían al cambiar un número. Ocupan el hueco que se guarda para los avisos, y así caben a 1280×720. En una ventana de 960×600 hay que bajar para leer la explicación, y los botones son más bajos para que el resultado apenas se mueva.

## Parte 5a: paquete de Windows

- **`npm run paquete`** crea `dist/calculadora-electrica-<versión>.msix`, de unos 160 MB: casi todo es Electron. `npm run paquete:probar` abre la app ya empaquetada y calcula 230 V entre 46 Ω.
- **Se usa el destino `appx` de electron-builder,** no el `msix`, que solo está en su versión 27, todavía en pruebas. Crea el mismo tipo de archivo, con las herramientas de Microsoft de 2024, y la Store admite los dos.
- **Versión 1.0.0:** la Store no admite que la primera cifra sea un 0.
- **Protocolo: `seastore-calculadora://`.** Es el que habrá que poner en el catálogo de SeaStore. La app no mira lo que venga detrás: probado con texto añadido. No es el `calculadora://` de sus páginas, que no sale de la ventana.
- **Desactivado lo que solo sirve para desarrollar:** arrancar como Node, `NODE_OPTIONS` y `--inspect`. Además, solo carga su propio paquete y comprueba que nadie lo ha cambiado: en una copia con una letra cambiada, la app se cerró sola.
- **Contenido revisado:** solo la app compilada, su icono y las licencias de las letras, React y decimal.js. Sin datos personales ni rutas del PC.
- **Defender** (firmas 1.467.151.0, sin exclusiones nuestras): nada en el paquete ni en la app descomprimida, el 2026-12-24. Hay que repetirlo con el paquete definitivo.
- **Iconos, aprobados por quien lleva el proyecto el 2026-12-24:** 16, 24, 32 y 48 dibujados aparte en `herramientas/dibujos/icono.mjs`; el de 64 es el aprobado. Los demás tamaños salen de ellos, ampliados por números enteros o centrados. Están en `aprobadas.json`, y `npm run dibujos` no los sobrescribe. Comprobado que Windows usa el de 16 y el de 32 en la ventana, y el de 32 en el programa.
- **Los datos de la cuenta no están en el repositorio.** Van en tres secretos de GitHub: `TIENDA_IDENTIDAD` (Package/Identity/Name), `TIENDA_FIRMA` (Package/Identity/Publisher) y `TIENDA_EDITOR` (Package/Properties/PublisherDisplayName). Sin ellos sale un paquete de prueba, y si se pide el de la Store, para y avisa.
- **Instalación, probada en GitHub el 2026-12-24:** la tarea `Paquete` instala una copia firmada con un certificado inventado, la abre desde `seastore-calculadora://` con texto añadido y la desinstala sin que quede su carpeta de datos. Pasó a la primera. Usa Windows Server y la identidad de prueba: falta verlo en un Windows normal, instalada desde la Store (5b). En el PC no se instala, porque habría que rebajar su seguridad.
- **Sin comprobar:** si Windows 10 con la pantalla ampliada usa las imágenes grandes del menú Inicio o amplía la pequeña.
- **Avisos de `npm audit`:** 8, uno alto. Están todos en electron-builder y lo que usa para empaquetar; en lo que lleva la app, ninguno. El arreglo pide una versión anterior o la 27, en pruebas. Hay que volver a mirarlo antes de publicar.

## Parte 5b: Microsoft Store en privado

- **Qué hay preparado:** la [guía](store/guia.md) paso a paso, los [textos de la ficha](store/ficha.md), cinco capturas y la [página de privacidad](privacidad.md). Las capturas se repiten con `node herramientas/capturas-store.mjs`, con la app compilada.
- **La app podía conectarse a internet, y ya no.** Si a Windows le falta el idioma, el corrector ortográfico de Electron baja de Google un diccionario. Visto abriéndola en croata y en vietnamita. Apagar el corrector no lo evita, así que se corta toda la red al arrancar. Lo comprueba `tests/e2e/red.e2e.ts`, que sin el arreglo falla. Lo aprobó quien lleva el proyecto.
- **Página de privacidad:** vive en el repositorio, y su dirección solo funciona cuando esté en `main`. Comprobado en la carpeta de datos de la app que no queda nada de lo escrito.
- **El paquete de la Store se queda un día en GitHub,** no 90: el repositorio es público, cualquiera con cuenta puede bajarlo y lleva el nombre de editor.
- **Paquete definitivo, creado en GitHub el 2026-12-24** desde `main` (`d3ee17a`) con los tres secretos. Allí se instaló, se abrió y se desinstaló. Defender (firmas 1.467.151.0) no encuentra nada en él ni en lo que lleva dentro. Borrado de GitHub después de descargarlo. Su huella SHA-256: `402945287df6eb4da49d834ad69443d45eac04ada5fd10d6cd595c7bbe4bfba5`.
- **Los datos de la cuenta** tienen la forma que toca, sin espacios de más. La web de Microsoft aceptó el paquete sin error de identidad: son los de la cuenta.
- **`npm audit`, el mismo día:** los mismos 8 avisos, solo en las herramientas de empaquetar. Ninguno en lo que lleva la app.
- **Enviada a Microsoft el 2026-12-24**, con público privado (solo el grupo `Pruebas`), sin fecha para hacerse pública y gratis. Edad: mayores de 3 años. A «¿es principalmente informativa o educativa?» se contestó que no.
- **Aprobada por Microsoft el mismo 2026-12-24.** Se comprobó que no es pública: sin cuenta, su dirección responde que el producto no existe.
- **Probada desde la Store en el PC de quien lleva el proyecto,** con Windows 11, el 2026-12-24: se instala con la firma de la Store, se abre, no hace ninguna conexión de red y, según quien lleva el proyecto, da 5 A con 230 V y 46 Ω. Desinstalada desde el menú Inicio, no quedan la app, ni su carpeta, ni su protocolo. Ningún aviso de Windows.
- **Sin comprobar: abrirla con internet cortado.** Se intentó, pero Windows no registró ningún corte y la app seguía abierta desde antes. Hay que volver a instalarla para hacerlo.
- **En un PC donde se ha desarrollado,** la app de la Store usa la carpeta `Calculadora eléctrica` que `npm run dev` deja en `AppData/Roaming`, y al desinstalarla esa carpeta se queda. A quien solo la instala no le pasa: lo comprueba la tarea `Paquete`.

## Cuenta de Microsoft

- **Tipo:** individual, porque el proyecto es personal. No se puede pasar a cuenta de empresa: habría que abrir otra.
- **Nombre reservado:** «Calculadora eléctrica», como app MSIX, el 2026-12-24. Microsoft [quita los nombres que no se usan en tres meses](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/reserve-your-apps-name), sin aclarar el día exacto. Si el 2027-03-10 no se ha enviado la app, hay que mirar cómo conservarlo.
- **Nombre de editor:** el paquete de la parte 5 tiene que llevar el mismo que la cuenta, letra por letra. No se apunta aquí: se copia de la web de Microsoft.
- **Primer envío:** el 2026-12-24, en privado (parte 5b). El nombre ya está en uso.

## Para otras fases de SeaStore

- **SeaStore también baja de Google el diccionario** del corrector si a Windows le falta el idioma (parte 5b). Comprobado abriéndola en croata el 2026-12-24, sin tocarla. Hay que arreglarlo allí de otra forma: cortar toda la red dejaría a la Tienda sin conexión.
- **Fase 4:** el protocolo de la Calculadora es `seastore-calculadora`.
- **Fase 4:** la ficha de la Calculadora dice que Ohm calcula solo la intensidad. Es un borrador que sustituirá el catálogo.
