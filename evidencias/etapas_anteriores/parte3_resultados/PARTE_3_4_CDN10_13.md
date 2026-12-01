# Resultados PARTE_3_4_CDN10_13

Comando: `node qa/run.js --only=CDN-10,CDN-11,CDN-12,CDN-13 --out=PARTE_3_4_CDN10_13`
Fecha: 2026-11-30T21:10:22.153Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 158.0.8127.36
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| DEFECTO REPRODUCIDO | 2 |
| OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | 2 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| CDN-10 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | Esperado: sin pageerror y #view con contenido. Observado: pageerror=["Cannot read properties of undefined (reading 'role')"]; console.error=0; #view=0 caracteres; botones de #nav=0; opciones de #roleSel=0 | 892 |
| CDN-11 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | Esperado: 2 ventas nuevas persistidas. Observado: base=1850 ventas; tras A=1851; tras B=1851; nuevas persistidas=1 (tras recargar A=1); id venta A=1851, id venta B=1851; registro de venta A presente al final=false; producto p01 en b1: stock 39 → 38 → 38; pageerror=0; console.error=0 | 716 |
| CDN-12 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | Esperado (por confirmar): semilla persistida en la carga. Observado: getItem tras goto=null; 1 s después=null; tras la primera acción=estado v=1 guardado; pageerror=0; console.error=0 | 1203 |
| CDN-13 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | Esperado (por confirmar): valor original conservado o respaldado. Observado: antes de la acción: valor v=2 intacto; después: dulcepan.v1 tiene v=1, igual al original=false; claves en localStorage=["dulcepan.v1"]; claves con la marca original=[]; #banner antes=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #banner después=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #toast=«»; #modal=«»; pageerror=0; console.error=0 | 213 |

## Observaciones pendientes de confirmación

| ID | Resultado en esta ejecución |
|---|---|
| CDN-12 | reproducida |
| CDN-13 | reproducida |
