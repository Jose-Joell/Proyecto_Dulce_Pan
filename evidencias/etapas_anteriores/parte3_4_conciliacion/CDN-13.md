# Evidencia individual — CDN-13

Ficha extraída después de la ejecución desde `qa/results/PARTE_3_4_CDN10_13.json`. No es una captura nueva y el caso no se repitió.

- Caso: Un estado con v distinto de 1 no debe sobrescribirse en silencio al primer guardado
- Tipo: DEF · Ejecución: EJECUTADA · duración: 213 ms
- Clasificación: OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN — reproducida en esta ejecución
- Campos en el JSON: etiqueta=«OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN», observacion=«reproducida»
- Fuente: Plan §9.1; F-4; load y save (l. 205-207)
- Fecha de la corrida: 2026-11-30T21:10:22.153Z · Chromium 158.0.8127.36 · código de salida de la corrida (los 4 casos): 0
- Pasos: `../09_pasos_reproduccion.md` (derivados del código de la prueba; no repetidos a mano).

## Detalle registrado

```
Esperado (por confirmar): valor original conservado o respaldado. Observado: antes de la acción: valor v=2 intacto; después: dulcepan.v1 tiene v=1, igual al original=false; claves en localStorage=["dulcepan.v1"]; claves con la marca original=[]; #banner antes=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #banner después=«Datos de ejemplo guardados solo en este navegador. Cambia la Vista para ver cada rol. Botón Datos para restaurar o empezar limpio. Entendido»; #toast=«»; #modal=«»; pageerror=0; console.error=0
```

## Alcance y límites

- Según load/save (l. 205-207), la app descarta el valor v=2, crea datos de ejemplo y los guarda con v=1; no convierte el original.
- Solo se buscó copia en localStorage y sessionStorage. No se puede afirmar pérdida definitiva. No es un defecto confirmado.
