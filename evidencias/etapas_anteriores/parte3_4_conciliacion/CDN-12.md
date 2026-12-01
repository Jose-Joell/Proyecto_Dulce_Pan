# Evidencia individual — CDN-12

Ficha extraída después de la ejecución desde `qa/results/PARTE_3_4_CDN10_13.json`. No es una captura nueva y el caso no se repitió.

- Caso: La carga inicial persiste la semilla
- Tipo: DEF · Ejecución: EJECUTADA · duración: 1203 ms
- Clasificación: OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN — reproducida en esta ejecución
- Campos en el JSON: etiqueta=«OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN», observacion=«reproducida»
- Fuente: Plan §9.1; F-4; A.D.1 #1; ningún documento aprobado lo exige
- Fecha de la corrida: 2026-11-30T21:10:22.153Z · Chromium 158.0.8127.36 · código de salida de la corrida (los 4 casos): 0
- Pasos: `../09_pasos_reproduccion.md` (derivados del código de la prueba; no repetidos a mano).

## Detalle registrado

```
Esperado (por confirmar): semilla persistida en la carga. Observado: getItem tras goto=null; 1 s después=null; tras la primera acción=estado v=1 guardado; pageerror=0; console.error=0
```

## Alcance y límites

- Comportamiento esperado sin respaldo en un documento aprobado. No es un defecto confirmado.
