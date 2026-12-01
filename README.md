# DulcePan

Prototipo académico de gestión para una panadería con sucursales. HTML, CSS y JavaScript nativo en un solo archivo.

## Estado

- Frontend cerrado como prototipo, con defectos y pendientes documentados en `CIERRE_FINAL_DULCEPAN.md`.
- **Sin backend, base de datos, API ni autenticación.** Los datos se guardan en `localStorage` (`dulcepan.v1`), por separado en cada navegador. Los datos iniciales son de ejemplo.
- El selector «Vista» simula roles; no es un control de seguridad.
- Los mensajes al cliente son simulados y los reportes no tienen validez fiscal, aunque algunos textos de la interfaz sugieran otra cosa (LEN-01 y LEN-02).

## Cómo abrir

Abre `DulcePan_Frontend_Integrado_v2.html` con doble clic. Es la versión vigente y el único HTML de la raíz. No requiere instalación ni servidor. Los enlaces a WhatsApp y Maps necesitan internet. Se probó en Chromium.

## Prueba rápida

Usa un perfil de navegador de pruebas, porque estas acciones cambian los datos guardados.

1. Cambia la «Vista» y revisa las pestañas de cada rol.
2. Caja: agrega un producto y cobra; revisa Inventario y Reportes.
3. Caja → Domicilio: crea un pedido y avánzalo en Pedidos hasta entregarlo.
4. Inventario: registra una transferencia.
5. Recarga: los cambios deben mantenerse.
6. Botón «Datos» → «Restaurar datos de ejemplo» (pide confirmar y **reemplaza todo**).

El botón «Modo oscuro» de la barra superior cambia el tema y recuerda la elección.

No uses dos pestañas a la vez: se pueden perder ventas (CDN-11).

## Contenido

| Ruta | Contenido |
|---|---|
| `DulcePan_Frontend_Integrado_v2.html` | Aplicación vigente: frontend principal con portal de cliente y etapa 2 |
| `CIERRE_FINAL_DULCEPAN.md` | Validación, consolidación, defectos y pendientes |
| `ESPECIFICACION_BACKEND_BASE_DATOS.md` | Inventario funcional, modelo, API preliminar, mapa, migración y decisiones |
| `versiones_anteriores/index/` | Versiones HTML históricas, backups y referencias de auditoría; no son la aplicación vigente |
| `logo/` | Espiga y nombre del logo en PNG transparente |
| `qa/` | Pruebas de la Parte 7, resultados y comparación de la Parte 8 |
| `evidencias/` | Capturas del cierre y documentos de etapas anteriores |
| `SHA256SUMS.txt` | Hashes SHA-256 de los archivos del proyecto, excepto el propio manifiesto |

La prueba `qa/responsive-a11y.test.js` no se ejecuta sola: va en `qa/tests/` de la infraestructura QA de la Etapa 2A (no incluida) y se lanza con `node qa/run.js --only=<IDs>` sobre una copia en `qa/work/`, indicada en `DULCEPAN_URL`.

## Para iniciar el backend

1. Resolver las decisiones de la sección F de la especificación, empezando por: si habrá datos reales, nombres de sucursales, permisos, estados y cancelación de pedidos, precio de la venta de delivery e ITBIS.
2. Elegir tecnología, base de datos, autenticación y despliegue.
3. Acordar el contrato de la API (por ejemplo, en OpenAPI).
4. Crear el esquema y los datos de prueba; empezar por catálogos y autorización, después ventas, pedidos e inventario con sus transacciones.
5. Separar el acceso a datos del frontend en una capa de repositorio antes de conectarlo.
6. No borrar `localStorage` hasta acordar y verificar la migración (sección E).
