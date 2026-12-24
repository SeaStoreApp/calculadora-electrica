# Textos para la Microsoft Store

Para copiar y pegar en la web de Microsoft siguiendo la [guía](guia.md). Los títulos en inglés son los de esa web.

## Ficha en español (Store listing · Spanish)

### Product name

Calculadora eléctrica

### Description

```text
Calcula la ley de Ohm, la intensidad de un aparato o lo que cuesta tenerlo encendido, y ve de dónde sale cada resultado. La Calculadora eléctrica enseña siempre la fórmula, la misma fórmula con tus números y los pasos.

QUÉ CALCULA
• Ley de Ohm: la intensidad, la tensión o la resistencia, a partir de las otras dos.
• Intensidad monofásica: a partir de la potencia, la tensión y el cos φ.
• Intensidad trifásica: a partir de la potencia, la tensión entre fases y el cos φ.
• Consumo y coste: los kWh que gasta un aparato y lo que cuestan con el precio que tú pongas.

PENSADA PARA NO EQUIVOCARSE
• Eliges la unidad de cada dato y del resultado, y siempre están a la vista.
• Si un dato no puede ser, avisa y no da ningún resultado.
• Si un número se puede leer de dos formas, como 1.500, pregunta cuál es.
• Calcula con todos los decimales y solo redondea al mostrar el resultado. Con «=» es exacto y con «≈» está redondeado.

PARA APRENDER
Cada cálculo tiene un ejemplo resuelto de la vida diaria, como un hervidor, un radiador o un compresor de taller. Ver el ejemplo no borra lo que hayas escrito.

SIN COMPLICACIONES
Es gratuita y funciona sin internet, sin cuenta y sin anuncios. No guarda lo que escribes: desaparece al cerrarla.

Es una ayuda para hacer cálculos. No elige cables ni protecciones, y no sustituye a un profesional.
```

### What's new in this version

Se deja vacío: es la primera versión.

### Product features

Uno en cada casilla:

```text
Ley de Ohm: intensidad, tensión o resistencia
Intensidad monofásica y trifásica, con cos φ
Consumo en kWh y coste con tu precio
La fórmula y los pasos, con tus números
Un ejemplo resuelto en cada cálculo
Avisa si un dato no puede ser
Funciona sin internet, sin cuenta y sin anuncios
```

### Short description

```text
Ley de Ohm, intensidad monofásica y trifásica, y consumo y coste de un aparato. Con la fórmula, tus números y los pasos siempre a la vista. Gratuita y sin internet.
```

### Search terms

Uno en cada casilla. La Store admite siete como mucho y no deja hablar de precios:

```text
ley de ohm
calculadora eléctrica
electricidad
intensidad
trifásica
monofásica
consumo eléctrico
```

### Screenshots (Desktop)

Están en [capturas](capturas), hechas con la app a 1920×1080. En este orden, con su pie:

| Archivo | Pie (caption) |
|---|---|
| `1-ley-de-ohm.png` | Ley de Ohm: elige qué calcular y escribe los otros dos datos |
| `2-monofasica-ejemplo.png` | Cada cálculo tiene un ejemplo resuelto de la vida diaria |
| `3-trifasica.png` | La fórmula, con tus números y los pasos |
| `4-consumo-y-coste.png` | Lo que gasta un aparato y lo que cuesta |
| `5-pregunta-si-hay-duda.png` | Si un número se puede leer de dos formas, pregunta |

### Store logos · 1:1 App tile icon (300 x 300)

[recursos/ficha-store.png](../../recursos/ficha-store.png)

Lo demás de esa página (vídeos, «Super hero art», «Short title», «Voice title»…) es opcional y se deja vacío.

## Propiedades (Properties)

| Campo | Qué poner |
|---|---|
| Category | Utilities + tools |
| Subcategory | Ninguna: solo hay copias de seguridad y gestores de archivos |
| ¿Accede, recoge o transmite datos personales? | No |
| Privacy policy URL | `https://github.com/SeaStoreApp/calculadora-electrica/blob/main/docs/privacidad.md` |
| Website | Vacío |
| Support contact info | `https://github.com/SeaStoreApp/calculadora-electrica/issues` |

**Product declarations.** Solo se deja marcada la que permite instalarla en otras unidades (`alternate drives or removable storage`). Las demás, sin marcar:

- **Copias en OneDrive** (`automatic backups to OneDrive`): viene marcada y se quita. La app no tiene datos que copiar.
- **Grabar y difundir clips** (`record and broadcast clips`): viene marcada y se quita. Es solo para juegos.
- **Accesibilidad** (`tested to meet accessibility guidelines`): Microsoft pide haberla probado con lector de pantalla, lupa y contraste alto. Todavía no se ha hecho.

## Cuestionario de edad (Age ratings)

Lo contesta quien lleva el proyecto. Esto es lo que hace la app, para responder sin dudar:

- Es una herramienta, no un juego ni una red social.
- No tiene violencia, sexo, lenguaje fuerte, drogas, apuestas ni nada que dé miedo.
- No deja hablar con otras personas ni compartir nada.
- No enseña la ubicación.
- No vende nada, ni dentro ni fuera de la app.
- No abre páginas de internet.
- No es «principalmente informativa o educativa»: es sobre todo una herramienta para calcular.

## Opciones del envío (Submission options)

### Restricted capabilities · runFullTrust

Microsoft pregunta por qué la app lo necesita. En inglés, porque lo lee su equipo:

```text
This is a classic desktop app built with Electron and packaged as MSIX. Its executable is a Win32 full-trust process, so the package must declare runFullTrust to start. The app does not use this capability for anything else: it has no elevated processes, services, drivers, background tasks or access to user files. It is an offline calculator and makes no network connections.
```

Dice: es un programa de escritorio normal, y Windows exige ese permiso para poder abrirlo. No lo usa para nada más.

### Notes for certification

```text
Thank you for reviewing this app. It is an offline electrical calculator, in Spanish only. No account, sign-in, hardware or internet connection is needed.

How to test it:
1. Open the app. It starts on "Ley de Ohm" (Ohm's law).
2. Press "Ver ejemplo" (See example), top right, to fill in a solved example.
3. Or type 230 in "Tensión" and 46 in "Resistencia". The result is 5 A.
4. Use the menu on the left for the other three calculators.

Typing 1.500 shows a question on purpose: in Spanish it can mean 1500 or 1.5, so the app asks before giving a result.

The app registers the seastore-calculadora: protocol only so that another app can open it. It ignores anything after the protocol name.
```

Dice: qué es la app, que está solo en español, cómo probarla en cuatro pasos, que la pregunta de 1.500 es a propósito y para qué sirve su protocolo.
