# Evidencia individual — CDN-10

Ficha extraída después de la ejecución desde `qa/results/PARTE_3_4_CDN10_13.json`. No es una captura nueva y el caso no se repitió.

- Caso: Estado parcial {v:1,branches:[],products:[]}: la app debe arrancar utilizable
- Tipo: DEF · Ejecución: EJECUTADA · duración: 892 ms
- Clasificación: DEFECTO REPRODUCIDO
- Campos en el JSON: etiqueta=«DEFECTO REPRODUCIDO»
- Fuente: Plan §9.1; H-08; load (l. 205); A.D.1 #24
- Fecha de la corrida: 2026-11-30T21:10:22.153Z · Chromium 158.0.8127.36 · código de salida de la corrida (los 4 casos): 0
- Pasos: `../09_pasos_reproduccion.md` (derivados del código de la prueba; no repetidos a mano).

## Detalle registrado

```
Esperado: sin pageerror y #view con contenido. Observado: pageerror=["Cannot read properties of undefined (reading 'role')"]; console.error=0; #view=0 caracteres; botones de #nav=0; opciones de #roleSel=0
```

## Alcance y límites

- No se probó interacción: el diagnóstico de «no utilizable» se basa en el pageerror y en #view, #nav y #roleSel vacíos. No se pulsó el botón Datos ni otros controles.
