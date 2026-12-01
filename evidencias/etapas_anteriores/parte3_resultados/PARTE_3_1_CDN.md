# Resultados PARTE_3_1_CDN

Comando: `node qa/run.js --only=CDN-01,CDN-02,CDN-03 --out=PARTE_3_1_CDN`
Fecha: 2026-11-30T20:42:43.613Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 157.0.8103.78
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| REGRESIÓN APROBADA | 3 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| CDN-01 | REG | EJECUTADA | REGRESIÓN APROBADA | título «DulcePan Gestión»; rol por defecto dueno «Don Rafael · Dueño»; pestañas (7): dash=Resumen, caja=Caja, delivery=Pedidos, inv=Inventario, cli=Clientes, rpt=Reportes, req=Requerimientos; activa: dash; pageerror=0; console.error=0; bloqueos de fuentes registrados=1 | 339 |
| CDN-02 | REG | EJECUTADA | REGRESIÓN APROBADA | peticiones totales=2 (no externas: 1); URLs externas=1: https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Instrument+Sans:wght@400;500;600&display=swap; hosts fuera de fonts.googleapis.com=0; hoja bloqueada a propósito=1 (los archivos gstatic que la hoja cargaría no pueden observarse con las fuentes bloqueadas) | 809 |
| CDN-03 | REG | EJECUTADA | REGRESIÓN APROBADA | 6 roles; pageerror=0; console.error=0 dueno: nav=[dash,caja,delivery,inv,cli,rpt,req] vistas(chars)=dash:1971 caja:1174 delivery:1299 inv:2263 cli:1097 rpt:638 req:1898 cajera: nav=[caja,delivery,inv,cli] vistas(chars)=caja:1174 delivery:1299 inv:2263 cli:1097 rep:Jhonny: sin botones de nav (por diseño, 1 pestaña); vista=ruta (411 chars) rep:Yeison: sin botones de nav (por diseño, 1 pestaña); vista=ruta (415 chars) contador: sin botones de nav (por diseño, 1 pestaña); vista=rpt (638 chars) cliente: sin botones de nav (por diseño, 1 pestaña); vista=pedir (1445 chars) | 1520 |
