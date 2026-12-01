# Resultados CIERRE_CDN_REDISENO

Comando: `node qa/run.js --only=CDN-01,CDN-02,CDN-03,CDN-04,CDN-05,CDN-06,CDN-07,CDN-08,CDN-09,CDN-10,CDN-11,CDN-12,CDN-13 --out=CIERRE_CDN_REDISENO --results-dir=/home/claude/cierre/qa_run/DulcePan_trabajo/qa/results_cierre`
Fecha: 2026-12-01T07:29:15.529Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 158.0.8127.36
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| REGRESIÓN APROBADA | 8 |
| FALLO DE REGRESIÓN | 1 |
| DEFECTO REPRODUCIDO | 2 |
| OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | 2 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| CDN-01 | REG | EJECUTADA | REGRESIÓN APROBADA | título «DulcePan Gestión»; rol por defecto dueno «Don Rafael · Dueño»; pestañas (7): dash=Resumen, caja=Caja, delivery=Pedidos, inv=Inventario, cli=Clientes, rpt=Reportes, req=Requerimientos; activa: dash; pageerror=0; console.error=0; bloqueos de fuentes registrados=0 | 641 |
| CDN-02 | REG | EJECUTADA | FALLO DE REGRESIÓN | hosts externos observados: [] | 750 |
| CDN-03 | REG | EJECUTADA | REGRESIÓN APROBADA | 6 roles; pageerror=0; console.error=0 dueno: nav=[dash,caja,delivery,inv,cli,rpt,req] vistas(chars)=dash:2033 caja:1222 delivery:1301 inv:2321 cli:1144 rpt:694 req:1979 cajera: nav=[caja,delivery,inv,cli] vistas(chars)=caja:1222 delivery:1301 inv:2321 cli:1144 rep:Jhonny: sin botones de nav (por diseño, 1 pestaña); vista=ruta (461 chars) rep:Yeison: sin botones de nav (por diseño, 1 pestaña); vista=ruta (465 chars) contador: sin botones de nav (por diseño, 1 pestaña); vista=rpt (694 chars) cliente: sin botones de nav (por diseño, 1 pestaña); vista=pedir (1516 chars) | 1347 |
| CDN-04 | REG | EJECUTADA | REGRESIÓN APROBADA | cambio de rol → primera pestaña en 6 roles (desde dueño/Reportes) dueno: tras recargar rol=dueno pestaña=req cajera: tras recargar rol=cajera pestaña=cli rep:Jhonny: tras recargar rol=rep:Jhonny pestaña=ruta rep:Yeison: tras recargar rol=rep:Yeison pestaña=ruta contador: tras recargar rol=contador pestaña=rpt cliente: tras recargar rol=cliente pestaña=pedir | 1978 |
| CDN-05 | REG | EJECUTADA | REGRESIÓN APROBADA | 15 combinaciones rol/pestaña; #nav sin hijos en los 4 roles de una pestaña; #brWrap visible solo en dash, delivery, rpt dueno/dash: nav hijos=7; brWrap hidden=false dueno/caja: nav hijos=7; brWrap hidden=true dueno/delivery: nav hijos=7; brWrap hidden=false dueno/inv: nav hijos=7; brWrap hidden=true dueno/cli: nav hijos=7; brWrap hidden=true dueno/rpt: nav hijos=7; brWrap hidden=false dueno/req: nav hijos=7; brWrap hidden=true cajera/caja: nav hijos=4; brWrap hidden=true cajera/delivery: nav hijos=4; brWrap hidden=false cajera/inv: nav hijos=4; brWrap hidden=true cajera/cli: nav hijos=4; brWrap hidden=true rep:Jhonny/ruta: nav hijos=0; brWrap hidden=true rep:Yeison/ruta: nav hijos=0; brWrap hidden=true contador/rpt: nav hijos=0; brWrap hidden=false cliente/pedir: nav hijos=0; brWrap hidden=true | 984 |
| CDN-06 | REG | EJECUTADA | REGRESIÓN APROBADA | venta previa: ventas=1851; 1.er clic → «Confirmar: Restaurar datos de ejemplo», estado idéntico; 2.º clic → productos=23, clientes=8, pedidos=40, ventas=1850 (=1851−1); aviso «Datos de ejemplo restaurados» | 743 |
| CDN-07 | REG | EJECUTADA | REGRESIÓN APROBADA | estado: ventas=0, clientes=0, pedidos=0, productos=23; aviso «Sistema limpio» portal: «Esta vista usa a la clienta de ejemplo Sra. Pérez. Restaura los datos de ejemplo desde el botón Datos.» recorrido de 6 roles y 15 vistas (7+4+1+1+1+1): 0 pageerror, 0 console.error | 1016 |
| CDN-08 | REG | EJECUTADA | REGRESIÓN APROBADA | visible al cargar → «Entendido» lo oculta (también tras cambiar rol/pestaña) → reaparece tras recargar y en una carga nueva | 612 |
| CDN-09 | REG | EJECUTADA | REGRESIÓN APROBADA | carga: 0 intentos de guardado; sin aviso de fallo con setItem fallando: intentos=2 (clave dulcepan.v1); nada guardado; Caja renderizada tras el 1.er fallo; avisos de fallo=1 tras ambos texto de #banner durante el fallo: «No se pudo guardar en este navegador. Los cambios se perderán al cerrar. Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido» tras restaurar setItem y antes de otra acción: avisos de fallo=1 (observación) tras el siguiente guardado: avisos de fallo=0; aviso de datos de ejemplo presente; guardado ui.role=cajera, ui.tab=cli pageerror=0; console.error=0 | 433 |
| CDN-10 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | Esperado: sin pageerror y #view con contenido. Observado: pageerror=["Cannot read properties of undefined (reading 'role')"]; console.error=0; #view=0 caracteres; botones de #nav=0; opciones de #roleSel=0 | 782 |
| CDN-11 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | Esperado: 2 ventas nuevas persistidas. Observado: base=1850 ventas; tras A=1851; tras B=1851; nuevas persistidas=1 (tras recargar A=1); id venta A=1851, id venta B=1851; registro de venta A presente al final=false; producto p01 en b1: stock 39 → 38 → 38; pageerror=0; console.error=0 | 721 |
| CDN-12 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | Esperado (por confirmar): semilla persistida en la carga. Observado: getItem tras goto=null; 1 s después=null; tras la primera acción=estado v=1 guardado; pageerror=0; console.error=0 | 1249 |
| CDN-13 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | Esperado (por confirmar): valor original conservado o respaldado. Observado: antes de la acción: valor v=2 intacto; después: dulcepan.v1 tiene v=1, igual al original=false; claves en localStorage=["dulcepan.v1"]; claves con la marca original=[]; #banner antes=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #banner después=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #toast=«»; #modal=«»; pageerror=0; console.error=0 | 288 |

## Observaciones pendientes de confirmación

| ID | Resultado en esta ejecución |
|---|---|
| CDN-12 | reproducida |
| CDN-13 | reproducida |
