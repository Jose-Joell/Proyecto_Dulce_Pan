# Resultados PARTE_3_3_CDN09

Comando: `node qa/run.js --only=CDN-09 --out=PARTE_3_3_CDN09`
Fecha: 2026-11-30T21:05:49.048Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 158.0.8127.36
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| REGRESIÓN APROBADA | 1 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| CDN-09 | REG | EJECUTADA | REGRESIÓN APROBADA | carga: 0 intentos de guardado; sin aviso de fallo con setItem fallando: intentos=2 (clave dulcepan.v1); nada guardado; Caja renderizada tras el 1.er fallo; avisos de fallo=1 tras ambos texto de #banner durante el fallo: «No se pudo guardar en este navegador. Los cambios se perderán al cerrar. Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido» tras restaurar setItem y antes de otra acción: avisos de fallo=1 (observación) tras el siguiente guardado: avisos de fallo=0; aviso de datos de ejemplo presente; guardado ui.role=cajera, ui.tab=cli pageerror=0; console.error=0 | 753 |
