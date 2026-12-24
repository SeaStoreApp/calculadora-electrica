# Calculadora eléctrica: especificación

> **Pendiente de aprobar.** Hasta que se apruebe el [traslado](traslado.md), manda el apartado 8.1 de la especificación de SeaStore. Esta nota se quita entonces.

App sencilla para Windows, gratuita y sin conexión a internet. **La prioridad es la exactitud, no la cantidad de funciones.**

Cada requisito está en un solo sitio. Lo propio de la Calculadora está aquí. Lo común a todas las apps está en la [especificación de SeaStore](https://github.com/SeaStoreApp/seastore/blob/main/docs/SPEC.md) y se cumple igual, sin copiarlo:

| Apartado de SeaStore | Qué rige aquí |
|---|---|
| 0 y 10 | Cómo se trabaja, y qué se entrega al terminar la fase |
| 1 | Prioridades si chocan entre sí |
| 2 y 3 | Tecnología, límites entre módulos, protecciones, `CLAUDE.md` y seguimiento |
| 5 | Sello «Cálculos comprobados» |
| 6 | Seguridad, y que Windows no bloquee la app |
| 7 y 11 | Aspecto e imágenes |
| 8, introducción | Motor separado de la interfaz, color de la app y ejemplos resueltos |
| 9 | Cómo se comprueba |
| 12 | Plugins y skill `/comprobar-calculo` |

## 1. Cálculos

Estos y ninguno más:

| Cálculo | Fórmula | Caso de prueba |
|---|---|---|
| Ley de Ohm: intensidad | I = V / R | 230 V, 46 Ω → 5 A |
| Ley de Ohm: tensión | V = I · R | 5 A, 46 Ω → 230 V |
| Ley de Ohm: resistencia | R = V / I | 230 V, 5 A → 46 Ω |
| Intensidad monofásica | I = P / (V · cos φ) | 2.300 W, 230 V, cos φ 1 → 10 A |
| Intensidad trifásica | I = P / (√3 · V · cos φ) | 10 kW, 400 V, cos φ 0,9 → 16,04 A |
| Consumo y coste | E = P · t; coste = E · precio | 2.000 W, 3 h, 0,15 €/kWh → 6 kWh y 0,90 € |

En la ley de Ohm se elige qué calcular (al abrir, la intensidad) y se escriben las otras dos magnitudes. Las tres formas siguen las mismas reglas y pasan las mismas pruebas. Al cambiar de una a otra se conserva lo escrito que siga haciendo falta. El resultado anterior no se copia como dato.

## 2. Datos

### Unidades

Siempre visibles y elegidas por el usuario, también la del resultado:

| Magnitud | Unidades |
|---|---|
| Tensión | V, kV |
| Resistencia | Ω, kΩ, MΩ |
| Intensidad | A, mA |
| Potencia | W, kW |
| Tiempo | min, h, días |
| Energía | kWh, Wh |
| Precio | €/kWh |

Al cambiar la unidad de un dato, el número escrito no cambia y el resultado se vuelve a calcular.

El precio del kWh lo pone el usuario. No se inventa una tarifa.

### Datos imposibles

Dan un aviso, nunca un resultado:

- Tensión, resistencia o intensidad cero.
- Cualquier valor negativo.
- cos φ fuera de 0 a 1. El 0 no se admite; el 1, sí.

Una potencia, un tiempo o un precio de 0 son posibles y dan 0.

### Cómo se leen los números

La coma es el separador decimal. El punto separa los miles.

| Se escribe | Qué ocurre |
|---|---|
| `1.500` | Es ambiguo: se pregunta si es 1500 o 1,5, y no hay resultado hasta que se responda |
| `1,500` | 1,5 |
| `1.500,25` | 1500,25 |
| `0.5`, `2.5` | 0,5 y 2,5: el punto no puede separar miles |

Se ve siempre el número que se ha entendido.

## 3. Resultado

- Aparece al completar los datos y se quita en cuanto uno deja de valer. Nunca queda a la vista un resultado de otros datos.
- Lleva la fórmula, la fórmula con los números del usuario y los pasos.
- Se calcula con todos los decimales y se redondea solo al mostrarlo.
- Lleva «=» si es exacto y «≈» si está redondeado.

### Redondeo

Se mira el valor exacto, en la unidad elegida. Los 5 se redondean hacia arriba.

| Resultado | Cómo se muestra |
|---|---|
| 1 o más | Hasta 2 decimales, sin ceros sobrantes |
| Menos de 1 | Tres cifras significativas, sin ceros sobrantes |
| Dinero | Siempre 2 decimales |
| Dinero, más de 0 y menos de un céntimo | «menos de 0,01 €» |

Los saltos llevan prueba propia:

| Salto | Valor exacto → en pantalla |
|---|---|
| Por debajo de 1 | 0,9994 → 0,999 · 0,9995 → 1 · 0,9999 → 1 |
| En 1 y por encima | 1 → 1 · 1,0049 → 1 · 1,005 → 1,01 |
| Por debajo de un céntimo | 0 → 0,00 € · 0,0099 y 0,00999 → menos de 0,01 € |
| En un céntimo y por encima | 0,01 → 0,01 € · 0,0149 → 0,01 € · 0,015 → 0,02 € |
| Un euro | 0,9949 → 0,99 € · 0,995 → 1,00 € · 1,0049 → 1,00 € · 1,005 → 1,01 € |

También el mismo resultado visto en dos unidades a cada lado de un salto, como 999,5 mA y 0,9995 A.

## 4. Textos

- «Tensión entre fases» en trifásica.
- «Potencia eléctrica absorbida» en monofásica y trifásica, con el aviso de que la placa de un motor indica la potencia en el eje.

## 5. Ejemplos

Los seis casos de la tabla del apartado 1, como situaciones cotidianas: por ejemplo, un aparato de 2.000 W encendido 3 horas. En la ley de Ohm, el ejemplo corresponde a lo que se haya elegido calcular.

## 6. Datos del usuario

La app no guarda nada en el ordenador, así que actualizarla o desinstalarla no puede borrar datos de nadie. Lo escrito se conserva al pasar de un cálculo a otro y desaparece al cerrar.

## 7. Aspecto propio

- Mismo mundo marino que SeaStore, con el amarillo de la Calculadora como acento, pero sobria.
- Los números y las unidades son los protagonistas.
- El mar está quieto. Nada se mueve junto a los números.

## 8. Casos contrastados

Diez casos resueltos a mano por quien lleva el proyecto, en `tests/contrastados/`. Se piden con el motor ya terminado y guardado en un commit, y antes de enseñar ningún resultado suyo. Si uno no coincide, se para y se mira: no se ajusta ni el caso ni el motor para que cuadre.

## 9. Paquete

- Se publica en la Microsoft Store en privado hasta la fase 4 de SeaStore.
- Declara un protocolo propio para que SeaStore la detecte y la abra. No lee nada de lo que le llegue por él.
