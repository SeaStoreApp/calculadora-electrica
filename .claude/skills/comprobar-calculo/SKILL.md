---
name: comprobar-calculo
description: Contrasta un cálculo de la Calculadora con su fórmula, lo resuelve por un segundo método independiente del motor y prueba los casos límite. Solo informa de las diferencias, no modifica nada. Úsala cuando se pida comprobar o contrastar un cálculo o un resultado.
argument-hint: "[cálculo y datos, por ejemplo: trifásica 10 kW, 400 V, cos φ 0,9]"
disallowed-tools: Edit, Write, NotebookEdit
---

Cálculo que hay que contrastar: $ARGUMENTS

**No modifiques nada:** ni el motor, ni las pruebas, ni los casos. Si algo no cuadra, se informa y se para.

Los diez casos a mano de quien lleva el proyecto no se calculan aquí hasta que haya dado sus resultados.

1. **La fórmula.** Lee el apartado 1 de `docs/SPEC.md` y comprueba que la fórmula y las unidades que usa el motor son las de ahí. Si falta un dato o una unidad, pregunta: no lo supongas.
2. **El segundo método.** Escribe los números con coma y sin separar los miles:

   ```bash
   node .claude/skills/comprobar-calculo/contrastar.mjs trifasica P=10kW V=400V cosfi=0,9 en=A
   ```

   | Cálculo | Datos | `en=` |
   |---|---|---|
   | `intensidad` | `V` `R` | `A` `mA` |
   | `tension` | `I` `R` | `V` `kV` |
   | `resistencia` | `V` `I` | `Ω` `kΩ` `MΩ` |
   | `monofasica`, `trifasica` | `P` `V` `cosfi` | `A` `mA` |
   | `consumo` | `P` `t` `precio` | `kWh` `Wh` |

   Resuelve el caso solo con números enteros, sin el motor ni `decimal.js`, y compara los dos resultados.
3. **Los casos límite.** `node .claude/skills/comprobar-calculo/contrastar.mjs limites` compara miles de casos que caen justo en un salto del redondeo, o a una pizca de él, en todos los cálculos y unidades. Después, `npx vitest run tests/motor`, que incluye los datos imposibles.
4. **El informe.** Una tabla con el motor, el segundo método y si coinciden, y debajo lo que no se haya podido comprobar. Si hay una diferencia, di en qué paso aparece.
