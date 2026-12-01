# Resultados CIERRE_PARTE7_ACC01_ACC06_corregidos

Comando: `node qa/run.js --only=ACC-01,ACC-06 --out=CIERRE_PARTE7_ACC01_ACC06_corregidos --results-dir=/home/claude/cierre/qa_run/DulcePan_trabajo/qa/results_cierre`
Fecha: 2026-12-01T07:32:50.553Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 158.0.8127.36
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| DEFECTO REPRODUCIDO | 1 |
| REGRESIÓN APROBADA | 1 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| ACC-01 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | sin nombre=25; solo placeholder/title=4; lista: caja:select[data-in=custId], caja:select[data-in=pay], caja:input[data-in=cashIn], cli:input#ncN, cli:input#ncP, cli:input#ncA, cli:select#ncS, rpt:textarea#csv, pedir:select[data-in=cSector], pedir:input[data-in=cAddr], pedir:select[data-in=cPay], caja-domicilio:select[data-in=custId], caja-domicilio:input[data-in=dName], caja-domicilio:input[data-in=dPhone], caja-domicilio:input[data-in=dAddr], caja-domicilio:select[data-in=dSector], caja-domicilio:select[data-in=dDriver], caja-domicilio:select[data-in=pay], modal Movimiento:select#mvT, modal Movimiento:select#mvP, modal Movimiento:select#mvB, modal Movimiento:select#mvTo, modal Movimiento:input#mvQ, modal Movimiento:select#mvR, modal Cancelar pedido:select#cr · respaldo: caja:input#q[data-in=search], cli:input[data-in=custQ], pedir:input[data-in=trackCode], caja-domicilio:input#q[data-in | 2115 |
| ACC-06 | REG | EJECUTADA | REGRESIÓN APROBADA | 14 pulsaciones de Tab: dash → caja → delivery → inv → cli → rpt → req → roleSel → brSel → openData → noteOff → prodSort → DIV → BODY; todos con indicador (outline o sombra); Enter y Espacio activan pestañas. Observación: tras activar una pestaña el foco queda en BODY | 257 |
