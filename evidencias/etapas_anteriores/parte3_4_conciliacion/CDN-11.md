# Evidencia individual — CDN-11

Ficha extraída después de la ejecución desde `qa/results/PARTE_3_4_CDN10_13.json`. No es una captura nueva y el caso no se repitió.

- Caso: Dos pestañas: A vende y B vende; deben persistir 2 ventas nuevas
- Tipo: DEF · Ejecución: EJECUTADA · duración: 716 ms
- Clasificación: DEFECTO REPRODUCIDO
- Campos en el JSON: etiqueta=«DEFECTO REPRODUCIDO»
- Fuente: Plan §9.1; H-08, F-4; A.D.1 #22
- Fecha de la corrida: 2026-11-30T21:10:22.153Z · Chromium 158.0.8127.36 · código de salida de la corrida (los 4 casos): 0
- Pasos: `../09_pasos_reproduccion.md` (derivados del código de la prueba; no repetidos a mano).

## Detalle registrado

```
Esperado: 2 ventas nuevas persistidas. Observado: base=1850 ventas; tras A=1851; tras B=1851; nuevas persistidas=1 (tras recargar A=1); id venta A=1851, id venta B=1851; registro de venta A presente al final=false; producto p01 en b1: stock 39 → 38 → 38; pageerror=0; console.error=0
```

## Alcance y límites

- Las dos pestañas estuvieron abiertas a la vez en el mismo contexto; las ventas fueron sucesivas (A y luego B), no simultáneas.
- No se conservaron los registros completos de cada venta (fecha, artículos, total, forma de pago); solo los datos del detalle.
