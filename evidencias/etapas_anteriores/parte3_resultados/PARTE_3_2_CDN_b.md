# Resultados PARTE_3_2_CDN_b

Comando: `node qa/run.js --only=CDN-04,CDN-05,CDN-06,CDN-07,CDN-08 --out=PARTE_3_2_CDN_b`
Fecha: 2026-11-30T20:46:39.056Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 157.0.8103.78
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| REGRESIÓN APROBADA | 5 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| CDN-04 | REG | EJECUTADA | REGRESIÓN APROBADA | cambio de rol → primera pestaña en 6 roles (desde dueño/Reportes) dueno: tras recargar rol=dueno pestaña=req cajera: tras recargar rol=cajera pestaña=cli rep:Jhonny: tras recargar rol=rep:Jhonny pestaña=ruta rep:Yeison: tras recargar rol=rep:Yeison pestaña=ruta contador: tras recargar rol=contador pestaña=rpt cliente: tras recargar rol=cliente pestaña=pedir | 2607 |
| CDN-05 | REG | EJECUTADA | REGRESIÓN APROBADA | 15 combinaciones rol/pestaña; #nav sin hijos en los 4 roles de una pestaña; #brWrap visible solo en dash, delivery, rpt dueno/dash: nav hijos=7; brWrap hidden=false dueno/caja: nav hijos=7; brWrap hidden=true dueno/delivery: nav hijos=7; brWrap hidden=false dueno/inv: nav hijos=7; brWrap hidden=true dueno/cli: nav hijos=7; brWrap hidden=true dueno/rpt: nav hijos=7; brWrap hidden=false dueno/req: nav hijos=7; brWrap hidden=true cajera/caja: nav hijos=4; brWrap hidden=true cajera/delivery: nav hijos=4; brWrap hidden=false cajera/inv: nav hijos=4; brWrap hidden=true cajera/cli: nav hijos=4; brWrap hidden=true rep:Jhonny/ruta: nav hijos=0; brWrap hidden=true rep:Yeison/ruta: nav hijos=0; brWrap hidden=true contador/rpt: nav hijos=0; brWrap hidden=false cliente/pedir: nav hijos=0; brWrap hidden=true | 1043 |
| CDN-06 | REG | EJECUTADA | REGRESIÓN APROBADA | venta previa: ventas=1851; 1.er clic → «Confirmar: Restaurar datos de ejemplo», estado idéntico; 2.º clic → productos=23, clientes=8, pedidos=40, ventas=1850 (=1851−1); aviso «Datos de ejemplo restaurados» | 836 |
| CDN-07 | REG | EJECUTADA | REGRESIÓN APROBADA | estado: ventas=0, clientes=0, pedidos=0, productos=23; aviso «Sistema limpio» portal: «Esta vista usa a la clienta de ejemplo Sra. Pérez. Restaura los datos de ejemplo desde el botón Datos.» recorrido de 6 roles y 15 vistas (7+4+1+1+1+1): 0 pageerror, 0 console.error | 1074 |
| CDN-08 | REG | EJECUTADA | REGRESIÓN APROBADA | visible al cargar → «Entendido» lo oculta (también tras cambiar rol/pestaña) → reaparece tras recargar y en una carga nueva | 762 |
