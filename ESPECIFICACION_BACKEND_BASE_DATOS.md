# DulcePan — Especificación de backend y base de datos (preliminar)

> **Este documento solo especifica. No existe backend, base de datos ni API.** La aplicación guarda todo en `localStorage` (clave `dulcepan.v1`) y no hace llamadas a ningún servidor. Los contratos son una propuesta para acordar con quien desarrolle el backend (DEC-03 y DEC-04).

Base del análisis: el script principal de `versiones_anteriores/index/DulcePan_Frontend_Final.html` (idéntico al del HTML rediseñado recibido), el *Registro de Decisiones de la Etapa 2* v1.1 y el *Documento Maestro* v1.

## 0. Cómo leer este documento

| Marca | Significado |
|---|---|
| **[IMP]** | Implementado hoy en el frontend (leído en el código). |
| **[APR]** | Aprobado en el Registro de Decisiones, **no implementado** en el frontend. |
| **[PROP]** | **Propuesta pendiente de confirmación.** No es una regla del negocio. |

Los tipos de columnas, estados HTTP, formatos y rutas son [PROP] en su totalidad. Las reglas RN-01, RN-03 y RN-07 figuran en el Registro como propuestas para validar; RN-11, RN-13 y RN-14, como diseño o recomendación por validar.

---

## A. Inventario funcional

### A.1 Roles actuales [IMP]

| Valor interno | Nombre en pantalla | Vistas |
|---|---|---|
| `dueno` | Don Rafael · Dueño | Resumen, Caja, Pedidos, Inventario, Clientes, Reportes, Requerimientos |
| `cajera` | Mariela · Cajera | Caja, Pedidos, Inventario, Clientes |
| `rep:Jhonny`, `rep:Yeison` | Repartidor | Mi ruta |
| `contador` | Luis · Contador | Reportes |
| `cliente` | Sra. Pérez · Clienta | Mis pedidos (cliente fijo `c1`) |

El rol se elige en un selector, sin autenticación. **Ninguna acción comprueba el rol**; solo cambia lo que se muestra. [APR] DEC-16 añade «Encargado de inventario» (no existe en la interfaz), limita al Cajero a su sucursal y DEC-17 exige autorización en backend.

### A.2 Módulos

| Módulo | Información usada | Consulta | Modifica | Rol actual |
|---|---|---|---|---|
| **Resumen** | ventas, pedidos, existencias, productos, sucursales | Ventas de hoy y variación frente a ayer a la misma hora; tickets y promedio; pedidos activos y atrasados (más de 45 min); agotados y stock bajo; entrega promedio y % a tiempo (14 días); ventas diarias (14 días); rendimiento por producto (30 días: 5 con mayor utilidad «Estrella», 5 con menor «Bajo rendimiento»); cancelaciones por motivo (14 días) | Nada (orden de tabla y filtro de sucursal) | dueño |
| **Caja** | productos, existencias, clientes, sectores, repartidores | Catálogo con búsqueda y categoría; disponible = stock − carrito; puntos del cliente | Venta, líneas, existencias, puntos; o pedido a domicilio, reserva de stock y mensaje simulado | dueño, cajera |
| **Pedidos** | pedidos, repartidores, mensajes | Tablero Recibido → En preparación → Listo → En ruta; cerrados hoy (según fecha de **creación**); 8 últimos mensajes | Estado, historial, repartidor, cancelación con motivo; al entregar crea una venta | dueño, cajera |
| **Inventario** | existencias, mínimos, movimientos, ventas | Stock por sucursal; venta por día (14 días previos, todas las sucursales); cobertura; reposición sugerida; 10 últimos movimientos | Entrada, merma, transferencia, aplicar sugerencia | dueño, cajera |
| **Clientes** | clientes, ventas | Búsqueda; compras, visitas, última compra; nivel (Plata desde RD$ 5,000, Oro desde RD$ 15,000); inactivo (más de 30 días); enlace de WhatsApp | Alta de cliente (no hay edición ni baja) | dueño, cajera |
| **Reportes** | ventas, líneas, movimientos de merma | Períodos: hoy, ayer, 7 días, mes actual, mes anterior; ventas, ITBIS, neto, utilidad, merma, delivery; cierre por sucursal; formas de pago; ventas por día (máx. 31 filas); CSV | Nada (copia el CSV) | dueño, contador |
| **Requerimientos** | constante `REQ` (17 filas fijas en el código) | Matriz de trazabilidad | Nada; no se guarda | dueño |
| **Mi ruta** | pedidos del repartidor | Listos y en ruta ordenados por sector; próximos; entregados hoy; enlaces a Maps y WhatsApp | Salida, entrega; «No pude entregar» (**hoy cancela y repone todo el stock**) | repartidor |
| **Mis pedidos** | productos, existencias, cliente `c1`, pedidos | Catálogo con disponibilidad según la sucursal del sector; 4 últimos pedidos; seguimiento **de cualquier pedido solo con el código** | Crea pedido, reserva stock | cliente |
| **Datos** (global) | todo el estado | — | Restaurar semilla o empezar limpio: **reemplaza todo**, con doble confirmación | todos los roles |

### A.3 Reglas implementadas que el backend debe conocer [IMP]

| Tema | Comportamiento actual |
|---|---|
| Precio y costo | Cada línea guarda `price` y `cost` del momento. El **nombre** del producto no se copia. |
| Totales de venta | `total = subtotal − descuento`. El cargo de delivery (`fee`) va aparte. |
| ITBIS | `total × 18 / 118`, 2 decimales (incluido en el precio; no se aplica al `fee`). Valor demostrativo. |
| Puntos | `floor(total/10)` si hay cliente. Canje: 100 puntos = hasta RD$ 50, solo en mostrador. |
| Efectivo | Solo se valida que alcance si se escribió un monto; vacío permite cobrar. |
| Delivery desde Caja | Exige nombre, dirección y teléfono de 10 dígitos o más. Usa **la sucursal seleccionada en Caja**, no la del sector. No registra descuento. |
| Pedido del portal | Sucursal según el sector. Exige dirección. |
| Repartidor | Automático: el de menos pedidos activos. Reasignar no deja historial. |
| Reserva | El stock se descuenta al crear el pedido; no hay columna de reservado ni movimiento. |
| Estados | `recibido → preparando → listo → ruta → entregado`; `cancelado` desde cualquier estado activo. |
| Venta de delivery | Se crea al entregar, **con los precios vigentes en ese momento** (no los del pedido) y **sin referencia al pedido**. |
| Movimientos | Solo entrada, merma y transferencia. Se conservan **60**. Sin identificador ni usuario. Ventas y pedidos no generan movimiento. |
| Existencias | Nunca bajan de 0 (se recortan). |
| Mensajes | Simulados; se conservan 40. |
| Sectores y cargos | Constante en código: Naco y Piantini (b1, 100), Bella Vista (b1, 120), Villa Mella y Sabana Perdida (b2, 150), Los Mina y Herrera (b3, 150), Las Caobas (b3, 170). |
| Utilidad en reportes | Ventas − costo de líneas, este último prorrateado por el factor `total/subtotal`. La merma se valora al costo **actual**. |
| «Efectivo esperado» | Suma `total + fee` de ventas en efectivo. No hay apertura ni fondo inicial. |
| Formas de pago | Suman `total + fee`; equivale a Ventas + Delivery. |
| Sucursales | b1 Naco, b2 Villa Mella, b3 Herrera. [APR] DEC-07 aprueba **Centro, Norte y Este**: no aplicado. |

### A.4 Aprobado y no implementado [APR]

| Referencia | Requisito |
|---|---|
| DEC-08, RN-04, RN-05 | Al cancelar, liberar una sola vez; si ya estaba preparado, separar unidades recuperables y merma. |
| DEC-09, RN-06 | Entrega fallida = **incidencia** con motivo, fecha y número de intento; permite reintentar sin liberar stock. |
| DEC-10, RN-10, RF-10 | Producción: elaboradas, aprovechables y merma; solo las aprovechables suman stock. |
| DEC-12, RN-08, RF-13 | Apertura y cierre de caja por sucursal, cajero y turno (alcance «básico si se mantiene acotado»). |
| DEC-16, DEC-17 | Rol Encargado de inventario; cajero limitado a su sucursal; autorización en servidor. |
| DEC-19, RN-09 | Lenguaje de recibo y resumen demostrativo, sin «factura» ni «fiscal» (la interfaz aún usa esos términos). |
| DEC-26 | La matriz de requerimientos va en la documentación, no necesita pestaña. |
| RN-11 | Seguimiento con código **más** verificación adicional (diseño recomendado). |
| RN-12, RF-14 | Bitácora: fecha, usuario, rol, sucursal, módulo, acción, registro y descripción. |
| RN-13 | Mínimos por sucursal, si el modelo lo permite (recomendación). Hoy el mínimo es global. |

---

## B. Modelo relacional [PROP]

Tipos con sintaxis PostgreSQL como referencia. Convenciones: `id uuid` o `bigint identity` (pendiente); importes `numeric(12,2)`; fechas `timestamptz`; cantidades `integer`. Los registros históricos no se borran: los catálogos se desactivan con `activo`.

### B.1 Diagrama de relaciones

```mermaid
erDiagram
  SUCURSAL ||--o{ EXISTENCIA : tiene
  PRODUCTO ||--o{ EXISTENCIA : en
  SUCURSAL ||--o{ SECTOR : atiende
  SUCURSAL ||--o{ USUARIO : "asigna (opcional)"
  ROL ||--o{ USUARIO : clasifica
  CLIENTE ||--o{ PEDIDO : "hace (opcional)"
  CLIENTE ||--o{ VENTA : "compra (opcional)"
  SUCURSAL ||--o{ PEDIDO : prepara
  SECTOR ||--o{ PEDIDO : destino
  USUARIO ||--o{ PEDIDO : reparte
  PEDIDO ||--|{ PEDIDO_LINEA : contiene
  PEDIDO ||--|{ PEDIDO_HISTORIAL : registra
  PEDIDO ||--o| VENTA : genera
  PEDIDO ||--o{ INCIDENCIA_ENTREGA : acumula
  SUCURSAL ||--o{ VENTA : emite
  VENTA ||--|{ VENTA_LINEA : contiene
  PRODUCTO ||--o{ VENTA_LINEA : vendido
  PRODUCTO ||--o{ PEDIDO_LINEA : pedido
  PRODUCTO ||--o{ MOVIMIENTO_INVENTARIO : mueve
  SUCURSAL ||--o{ MOVIMIENTO_INVENTARIO : origen
  CLIENTE ||--o{ PUNTOS_MOVIMIENTO : acumula
  SESION_CAJA ||--o{ VENTA : agrupa
```

### B.2 Entidades que respaldan funciones implementadas

**`sucursal`**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| nombre | text | NOT NULL, UNIQUE |
| activo | boolean | NOT NULL, default true |

`size` de la semilla solo sirve para generar datos de ejemplo; no se modela.

**`rol`** (`id` PK, `codigo` text UNIQUE) y **`usuario`** — necesarios por DEC-17; hoy no existen.

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| nombre | text | NOT NULL |
| login | text | UNIQUE, NOT NULL [PROP] |
| password_hash | text | NOT NULL [PROP según autenticación] |
| rol_id | clave | FK rol, NOT NULL. Un rol por usuario [PROP] |
| sucursal_id | clave | FK sucursal, NULL; obligatorio para cajero (validar en servidor) |
| cliente_id | clave | FK cliente, NULL, UNIQUE; solo rol cliente [PROP] |
| activo | boolean | NOT NULL |

**Repartidores:** hoy son dos nombres en `drivers`. [PROP] Son usuarios con rol `repartidor`; no hace falta una tabla aparte salvo que se pidan datos propios (vehículo, zona), de los que no hay evidencia.

**`producto`**

| Campo | Tipo | Restricciones | Origen |
|---|---|---|---|
| id | clave | PK | `id` |
| nombre | text | NOT NULL | `name` |
| categoria | text | CHECK IN (Pan, Salado, Dulce, Bebida) | `cat` |
| precio | numeric(12,2) | CHECK ≥ 0 | `price` |
| costo | numeric(12,2) | CHECK ≥ 0 | `cost` |
| stock_minimo | integer | CHECK ≥ 0 | `min` |
| activo | boolean | NOT NULL | [PROP] |

`w` es el peso del generador de la semilla; no se modela. La interfaz no permite crear ni editar productos.

**`existencia`** — PK (`sucursal_id`, `producto_id`), ambas FK; `cantidad integer NOT NULL CHECK ≥ 0`; `stock_minimo integer NULL` [PROP, RN-13: si es NULL se usa el del producto]. `cantidad` es lo **disponible**, ya descontadas las reservas, como hoy.

**`movimiento_inventario`** — libro de solo inserción, sin tope de registros.

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| creado_en | timestamptz | NOT NULL |
| tipo | text | CHECK IN: `entrada`, `merma`, `transferencia` [IMP]; `carga_inicial`, `venta`, `reserva_pedido`, `liberacion_pedido`, `produccion`, `ajuste` [PROP] |
| producto_id | clave | FK, NOT NULL |
| sucursal_id | clave | FK, NOT NULL (origen) |
| sucursal_destino_id | clave | FK, NULL; obligatorio y distinto del origen solo en transferencia |
| cantidad | integer | CHECK > 0; el signo se deduce del tipo (`ajuste` requiere dirección) |
| motivo | text | NULL; obligatorio en merma (Vencido, Quemado, Se cayó, Obsequio) |
| costo_unitario | numeric(12,2) | [PROP] copia para valorar merma histórica |
| usuario_id | clave | FK usuario, NULL solo en datos migrados |
| venta_id, pedido_id | clave | FK, NULL; origen del movimiento [PROP] |

**`cliente`**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| nombre | text | NOT NULL |
| telefono | text | NOT NULL, 10 dígitos o más [IMP]. **Unicidad y longitud máxima: pendientes** (ver CLI-07 y CLI-08) |
| direccion | text | puede estar vacía [IMP] |
| sector_id | clave | FK sector |
| anio_alta | smallint | `since` |
| saldo_puntos | integer | CHECK ≥ 0 [PROP] |

Compras, visitas, última compra y nivel se **calculan** desde `venta`; no se guardan.

**`puntos_movimiento`** [PROP, para conservar historial] — `id`, `cliente_id` FK, `venta_id` FK NULL, `puntos integer` (con signo), `tipo` (`saldo_inicial`, `ganado`, `canje`), `creado_en`.

**`sector`** (hoy constante) — `id`, `nombre` UNIQUE, `sucursal_id` FK, `cargo_delivery numeric(12,2) CHECK ≥ 0`, `activo`. La asignación definitiva está pendiente (RN-07, RN-14).

**`pedido`**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| codigo | text | UNIQUE; formato `DP-<n>` [IMP]; secuencia en servidor [PROP] |
| creado_en | timestamptz | NOT NULL |
| sucursal_id | clave | FK, NOT NULL |
| cliente_id | clave | FK, NULL (cliente general) |
| nombre_contacto, telefono, direccion | text | NOT NULL; copia del momento [IMP] |
| sector_id | clave | FK, NOT NULL |
| sector_nombre | text | copia histórica [PROP] |
| subtotal, cargo_delivery | numeric(12,2) | CHECK ≥ 0 |
| metodo_pago | text | CHECK IN (Efectivo, Tarjeta, Transferencia) |
| repartidor_id | clave | FK usuario, NULL; hoy siempre se asigna al crear |
| estado | text | CHECK IN (recibido, preparando, listo, ruta, entregado, cancelado). Correspondencia con Maestro §4 (Pendiente, Confirmado, En preparación, Listo, En camino, Entregado, Incidencia): **pendiente** |
| motivo_cancelacion | text | NULL; obligatorio si está cancelado |
| entregado_en | timestamptz | NULL |
| version | integer | control de concurrencia [PROP] |

**`pedido_linea`** — `id`; `pedido_id` FK; `producto_id` FK; `nombre_producto` text [PROP]; `cantidad` CHECK > 0; `precio_unitario`, `costo_unitario` numeric. [PROP] UNIQUE (`pedido_id`, `producto_id`).

**`pedido_historial`** — `id`, `pedido_id` FK, `estado`, `ocurrido_en` [IMP: `hist`]; `usuario_id` y `nota` [PROP]. Solo inserción.

**`venta`**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | clave | PK |
| numero | text | UNIQUE; hoy `F-000000` derivado de `id`. Prefijo y nombre por revisar (DEC-19) |
| creado_en | timestamptz | NOT NULL |
| sucursal_id | clave | FK, NOT NULL |
| cliente_id | clave | FK, NULL |
| pedido_id | clave | FK, NULL, **UNIQUE** (una venta por pedido) [PROP; hoy no existe el vínculo] |
| canal | text | CHECK IN (caja, delivery) |
| metodo_pago | text | CHECK IN (Efectivo, Tarjeta, Transferencia) |
| total, descuento, cargo_delivery, itbis | numeric(12,2) | CHECK ≥ 0 |
| efectivo_recibido | numeric(12,2) | NULL |
| puntos_ganados | integer | default 0 |
| usuario_id | clave | FK, NULL solo en datos migrados [PROP] |
| sesion_caja_id | clave | FK, NULL [APR] |

**`venta_linea`** — como `pedido_linea`, con `venta_id` FK.

**Pagos:** hoy cada venta tiene un solo método y no se procesa dinero (RN-15). **No se propone tabla `pago`.** Se justificaría con pagos mixtos, parciales o anticipados; el prepago de delivery está pendiente.

**Entregas:** repartidor, estado y hora de entrega viven en `pedido` y su historial. **No se propone tabla `entrega`**; sí `incidencia_entrega` (B.3).

### B.3 Entidades de requisitos aprobados, aún sin interfaz [APR; campos PROP]

| Tabla | Campos principales | Relaciones y restricciones |
|---|---|---|
| `incidencia_entrega` | id, pedido_id, intento, motivo, ocurrido_en, usuario_id, resolucion | FK pedido; UNIQUE (pedido_id, intento) |
| `produccion` | id, sucursal_id, producto_id, elaboradas, aprovechables, merma, creado_en, usuario_id | cantidades ≥ 0. [PROP] `aprovechables + merma = elaboradas`: confirmar |
| `sesion_caja` | id, sucursal_id, usuario_id, abierta_en, fondo_inicial, cerrada_en, efectivo_esperado, efectivo_contado, diferencia, observacion | [PROP] una sesión abierta por cajero y sucursal. «Turno» sin definir |
| `bitacora` | id, ocurrido_en, usuario_id, rol, sucursal_id, modulo, accion, entidad, entidad_id, descripcion | solo inserción |

**No se modelan:** requerimientos (DEC-26: documentación); administración de usuarios (DEC-18: opcional); cupones (DEC-20); devoluciones, facturación fiscal y pagos reales (exclusiones del Registro §6). Los **mensajes** son simulados: una tabla de notificaciones solo tendría sentido si se aprueba un envío real.

### B.4 Conservación del historial

- Copiar en cada línea nombre, precio y costo; copiar en el pedido los datos de contacto y el cargo.
- No usar borrado en cascada sobre ventas, pedidos ni movimientos; usar `ON DELETE RESTRICT`.
- Ventas, movimientos, historial y bitácora no se editan: las correcciones son registros nuevos.
- Toda variación de `existencia` genera un movimiento en la misma transacción.

---

## C. API REST preliminar [PROP — documentada, no implementada]

### C.1 Convenciones

- Base `/api`, JSON, HTTPS. Fechas ISO 8601 con desfase; el «día de negocio» se calcula en `America/Santo_Domingo`.
- Listados: `?page=&pageSize=` (tamaño y límite pendientes) y respuesta `{ items, page, pageSize, total }`.
- Escrituras transaccionales: cabecera `Idempotency-Key`; repetirla devuelve el resultado original.
- Error: `{ "error": { "code": "STOCK_INSUFICIENTE", "message": "…", "details": [] } }`.

| Estado | Uso |
|---|---|
| 400 | Petición mal formada |
| 401 | Sin sesión o sesión vencida |
| 403 | Rol o sucursal sin permiso |
| 404 | Recurso inexistente (o ajeno, para no revelarlo) |
| 409 | Conflicto: stock, estado, versión, caja ya abierta, clave de idempotencia reutilizada con otro cuerpo |
| 422 | Regla de validación incumplida |
| 429 | Demasiados intentos (login y seguimiento público) |
| 500 | Error interno, sin detalles técnicos; con identificador de correlación |

**Autenticación.** [PROP] Sesión en servidor con cookie `HttpOnly`, `Secure`, `SameSite`, más protección CSRF en escrituras. La alternativa JWT queda a decisión del equipo.

**Autorización.** En cada petición, en el servidor: rol y alcance (sucursal del cajero, pedidos asignados al repartidor, datos propios del cliente). La identidad, la sucursal permitida, los precios y los totales **no se aceptan del navegador**.

**Roles en las tablas:** D = Dueño/Administrador · C = Cajero (su sucursal) · I = Encargado de inventario · R = Repartidor · T = Contador · Cl = Cliente. La matriz parte de la interfaz actual y de DEC-16; **cada asignación debe confirmarse**, en especial si Cajero conserva escritura en inventario (hoy ve y usa todo ese módulo; el plan QA trata esa restricción como funcionalidad futura).

### C.2 Autenticación y catálogos

| Método y ruta | Propósito | Entrada | Respuesta | Validaciones | Rol |
|---|---|---|---|---|---|
| POST `/auth/login` | Iniciar sesión | login, contraseña | usuario, rol, sucursal | credenciales, usuario activo, límite de intentos | público |
| POST `/auth/logout` | Cerrar sesión | — | 204 | sesión válida | autenticado |
| GET `/auth/me` | Sesión actual | — | usuario, rol, permisos | sesión | autenticado |
| GET `/sucursales` | Listar sucursales | — | lista | filtra por alcance | autenticado |
| GET `/sectores` * | Sectores y cargos | — | lista | solo activos | autenticado |
| GET `/productos` | Catálogo | categoria, q | lista (**sin costo** para Cl y R) | — | autenticado |
| GET `/repartidores` * | Repartidores y carga | sucursalId opcional | id, nombre, pedidos activos | — | D, C |

`*` = ruta que no figura en el Maestro §7.2.

### C.3 Caja y ventas

| Método y ruta | Propósito | Entrada | Respuesta | Validaciones | Rol |
|---|---|---|---|---|---|
| POST `/ventas` | Venta de mostrador | sucursalId, líneas {productoId, cantidad}, clienteId?, canjearPuntos?, metodoPago, efectivoRecibido? | 201 venta con líneas y recibo | T-1 | D, C |
| GET `/ventas/{id}` * | Consultar recibo | id | venta | alcance | D, C, T |
| GET `/ventas` | Listar | desde, hasta, sucursalId, página | lista | rango válido | D, T; C solo su sucursal |
| POST `/cajas/aperturas` [APR] | Abrir caja | sucursalId, fondoInicial | sesión | sin otra abierta; fondo ≥ 0 | D, C |
| GET `/cajas/actual` * [APR] | Sesión abierta | — | sesión o 404 | alcance | D, C |
| POST `/cajas/{id}/cierres` [APR] | Cerrar caja | efectivoContado, observacion | esperado, contado, diferencia | abierta; esperado calculado en servidor | D, C |

### C.4 Pedidos, Mi ruta y Mis pedidos

| Método y ruta | Propósito | Entrada | Respuesta | Validaciones | Rol |
|---|---|---|---|---|---|
| GET `/pedidos` | Tablero o cerrados | sucursalId, estado, fecha | lista | alcance | D, C |
| GET `/pedidos/{id}` * | Detalle | id | pedido, líneas, historial | alcance | D, C, R asignado, Cl propietario |
| POST `/pedidos` | Crear pedido | líneas, contacto, sectorId, dirección, metodoPago, sucursalId (solo personal), clienteId?, repartidorId? | 201 pedido | T-2 | D, C, Cl (a su nombre) |
| PATCH `/pedidos/{id}/estado` | Avanzar un paso | estadoDestino, version | pedido | T-3; solo el siguiente estado | D, C; R: listo→ruta y ruta→entregado, solo los suyos |
| PATCH `/pedidos/{id}/repartidor` | Reasignar | repartidorId, version | pedido | pedido activo; repartidor válido; registrar historial | D, C |
| POST `/pedidos/{id}/cancelacion` * | Cancelar | motivo, version; [APR] por línea: recuperables y merma | pedido | T-4 | D, C. R: **pendiente** (hoy puede, vía «No pude entregar») |
| POST `/pedidos/{id}/incidencias` * [APR] | Entrega fallida | motivo | incidencia con intento | pedido en ruta; no libera stock | R asignado, D, C |
| GET `/mi-ruta` * | Entregas propias | — | listos, en ruta, próximos, entregados hoy | repartidor tomado de la sesión | R |
| GET `/mis-pedidos` * | Pedidos propios | límite | lista con historial | cliente tomado de la sesión | Cl |
| POST `/seguimiento` * | Seguir por código | codigo, telefono | estado e historial, sin datos personales | RN-11 (por validar); límite de intentos | público o Cl (pendiente) |

### C.5 Inventario y producción

| Método y ruta | Propósito | Entrada | Respuesta | Validaciones | Rol |
|---|---|---|---|---|---|
| GET `/inventario?sucursalId=` | Existencias | sucursalId opcional | existencias, mínimo, venta/día, cobertura | alcance (la vista actual compara las 3 sucursales: confirmar para C) | D, I, C |
| GET `/inventario/movimientos` | Historial | filtros, página | lista | alcance | D, I, C |
| POST `/inventario/movimientos` | Entrada o merma | tipo, productoId, sucursalId, cantidad, motivo | movimiento y stock | T-5 | D, I; C pendiente |
| POST `/inventario/transferencias` | Transferir | productoId, origenId, destinoId, cantidad | movimiento y ambos stocks | T-6 | D, I; C pendiente |
| GET `/inventario/sugerencias` * | Reposición | — | transferencias y compras sugeridas | cálculo en servidor | D, I, C |
| POST `/inventario/sugerencias/aplicaciones` * | Aplicar una | contenido: tipo, productoId, origen, destino, cantidad | movimiento | recalcular y rechazar (409) si cambió; **no identificar por posición** como hoy | D, I |
| GET `/produccion` [APR] | Consultar producción | sucursalId, desde, hasta | lista | alcance | D, I |
| POST `/produccion` [APR] | Registrar producción | sucursalId, productoId, elaboradas, aprovechables, merma | registro y stock | cantidades coherentes; suma solo aprovechables | D, I |

Fórmulas actuales de sugerencia [IMP]: aplica si `stock < min`; necesidad = `max(1, ceil(min×1.5 − stock))`; donante = sucursal con mayor `stock − ceil(min×1.3)` positivo; si no hay, comprar `ceil(min×2 − stock)`.

### C.6 Clientes, reportes y actividad

| Método y ruta | Propósito | Entrada | Respuesta | Validaciones | Rol |
|---|---|---|---|---|---|
| GET `/clientes` | Buscar y listar con estadísticas | q, página | lista, nivel, compras, visitas, última | minimizar datos personales | D, C |
| POST `/clientes` | Alta | nombre, telefono, direccion, sectorId | 201 cliente | nombre; teléfono ≥ 10 dígitos [IMP]; duplicados y máximo **pendientes** | D, C |
| GET `/reportes/resumen` | Panel | sucursalId | indicadores de Resumen | alcance | D |
| GET `/reportes/ventas` | Reporte del período | desde, hasta, sucursalId | totales, por pago, sucursal y día, merma | rango y zona horaria | D, T |
| GET `/reportes/ventas.csv` * | Exportar | mismos filtros | CSV (`fecha,hora,factura,sucursal,canal,pago,producto,cantidad,precio,total_linea`) | neutralizar fórmulas de hoja de cálculo | D, T |
| GET `/reportes/cierre-mensual` [APR] | Resumen mensual demostrativo | año, mes | resumen | sin afirmaciones fiscales | D, T |
| GET `/actividades` [APR] | Bitácora | filtros, página | eventos | solo lectura | D |

**Requerimientos:** no necesita API. **Datos (restaurar / limpiar):** no se propone endpoint en producción; en desarrollo usar un script de semilla.

### C.7 Reglas de validación y transacciones

Todas las operaciones siguientes son atómicas: o se aplica todo o nada. Para el stock, usar una actualización condicional (`… SET cantidad = cantidad − :n WHERE … AND cantidad ≥ :n`) o bloqueo de fila, en orden fijo de producto para reducir interbloqueos. Líneas: al menos una, cantidades enteras > 0, productos activos, sin repetidos.

| ID | Operación | Validar | Efectos en una sola transacción |
|---|---|---|---|
| T-1 | Venta de mostrador | sesión, rol, sucursal; stock; canje con saldo ≥ 100 y cliente; efectivo si se envía (¿obligatorio? pendiente) | precios y costos del servidor; total, descuento, ITBIS, puntos; venta y líneas; descuento de stock y movimientos; puntos; bitácora |
| T-2 | Crear pedido | contacto, dirección, sector activo; sucursal permitida; stock | número; pedido, líneas, historial; reserva (descuento y movimientos); repartidor por menor carga |
| T-3 | Avanzar estado | transición permitida; `version`; asignación del repartidor | estado e historial. Si es `entregado`: hora, **una sola** venta ligada al pedido y puntos; **sin** descontar stock otra vez (RN-02) |
| T-4 | Cancelar | pedido activo; motivo válido; `version` | liberar **una sola vez** (RN-04); [APR] recuperables al stock y resto como merma (RN-05); estado, historial y movimientos. Si ya está cancelado o entregado: 409 |
| T-5 | Entrada o merma | cantidad > 0; merma ≤ stock; motivo | stock y movimiento |
| T-6 | Transferencia | origen ≠ destino; origen con stock | resta, suma y movimiento |
| T-7 [APR] | Cierre de caja | sesión abierta y propia | calcular esperado, guardar contado y diferencia, cerrar |

**Divergencia a decidir antes de implementar T-3:** hoy la venta de delivery usa los precios vigentes al entregar, que podrían diferir de lo cotizado en el pedido. [PROP] Usar la copia de `pedido_linea`. Es un **cambio de regla** y requiere aprobación.

Los defectos CDN-11 (dos pestañas pierden una venta y repiten el número) muestran por qué números, stock y concurrencia deben resolverse en el servidor.

---

## D. Mapa frontend → API

«LS» = la función lee o modifica el estado que se guarda en `localStorage`. Todos los datos consultados proceden hoy de ese estado, iniciado con datos de ejemplo de `seed()`.

| Módulo | Acción del usuario | Función actual | Datos | Endpoint futuro | Entidades | Hoy |
|---|---|---|---|---|---|---|
| Global | Abrir la app | `load`, `seed`, `render` | todo | `GET /auth/me` + consultas por módulo | todas | LS, demo |
| Global | Guardar | `save`, `commit` | todo (reescritura completa) | se sustituye por cada escritura | todas | LS |
| Global | Cambiar vista/rol | `IN.role` | `ui` | `/auth/login`, `/auth/logout` | usuario, rol | LS, simulado |
| Global | Filtrar sucursal | `IN.branch` | `ui.branch` | parámetro `sucursalId` | sucursal | LS |
| Global | Restaurar / limpiar | `A.resetDo` | todo | ninguno (script de desarrollo) | — | LS, demo |
| Resumen | Ver indicadores | `vDash`, `prodStats`, `lineChart` | sales, orders, stock | `GET /reportes/resumen` | venta, venta_linea, pedido, existencia | cálculo local |
| Caja | Ver catálogo | `vPOS`, `renderGrid` | products, stock | `GET /productos`, `GET /inventario` | producto, existencia | demo |
| Caja | Armar carrito | `A.add`, `A.qty`, `calcCart` | `U.cart` | permanece en el navegador | — | memoria |
| Caja | Cobrar | `A.confirmSale` → `makeSale`, `setStock` | sales, stock, customers | `POST /ventas` | venta, venta_linea, existencia, movimiento, puntos | LS |
| Caja | Ver/copiar recibo | `receipt`, `copyText` | sale | respuesta de la venta o `GET /ventas/{id}` | venta | local |
| Caja | Crear pedido | `A.confirmSale` → `newOrder`, `pickDriver`, `pushMsg` | orders, stock, msgs | `POST /pedidos` | pedido, líneas, historial, existencia, movimiento | LS |
| Pedidos | Ver tablero | `vDeliv`, `oCard` | orders, msgs | `GET /pedidos` | pedido | LS |
| Pedidos / Mi ruta | Avanzar o entregar | `A.adv` → `advance` | orders, sales, customers | `PATCH /pedidos/{id}/estado` | pedido, historial, venta, puntos | LS |
| Pedidos / Mi ruta | Cancelar / «No pude entregar» | `A.cancelDo` → `cancelOrder` | orders, stock | `POST …/cancelacion`; [APR] `POST …/incidencias` | pedido, existencia, movimiento, incidencia | LS |
| Pedidos | Reasignar | `IN.odrv` | order.driver | `PATCH /pedidos/{id}/repartidor` | pedido, historial | LS |
| Pedidos | WhatsApp | `waLink` | teléfono | ninguno (enlace externo) | — | enlace |
| Inventario | Ver stock y sugerencias | `vInv`, `avgDaily`, `suggestions` | stock, sales, moves | `GET /inventario`, `GET /inventario/sugerencias`, `GET …/movimientos` | existencia, venta_linea, movimiento | cálculo local |
| Inventario | Entrada o merma | `openMove`, `A.doMove`, `move` | stock, moves | `POST /inventario/movimientos` | existencia, movimiento | LS |
| Inventario | Transferir | `A.doMove` | stock, moves | `POST /inventario/transferencias` | existencia, movimiento | LS |
| Inventario | Aplicar sugerencia | `A.applySug` | stock, moves | `POST /inventario/sugerencias/aplicaciones` | existencia, movimiento | LS |
| Clientes | Listar y buscar | `vCli`, `custStats` | customers, sales | `GET /clientes` | cliente, venta | LS |
| Clientes | Alta | `A.addCust` | customers | `POST /clientes` | cliente | LS |
| Reportes | Consultar período | `vRpt`, `range` | sales, moves | `GET /reportes/ventas` | venta, líneas, movimiento | cálculo local |
| Reportes | Copiar CSV | `csvOf`, `A.copyCsv` | sales | `GET /reportes/ventas.csv` | venta, líneas | local |
| Requerimientos | Ver matriz | `vReq`, `REQ` | constante | ninguno | — | texto fijo |
| Mi ruta | Ver entregas | `vRuta` | orders | `GET /mi-ruta` | pedido | LS |
| Mis pedidos | Catálogo y carrito | `vPedir`, `A.cq` | products, stock | `GET /productos`, disponibilidad por sector | producto, existencia, sector | demo; carrito en memoria |
| Mis pedidos | Pedir | `A.cOrder` → `newOrder` | orders, stock | `POST /pedidos` | pedido | LS |
| Mis pedidos | Seguir por código | `IN.trackCode`, `timeline` | orders | `POST /seguimiento` | pedido, historial | LS |

**Módulos que se conectarán a la API:** Resumen, Caja, Pedidos, Inventario, Clientes, Reportes, Mi ruta y Mis pedidos. Requerimientos no.

La **disponibilidad para el portal** necesita una consulta que no exponga el inventario completo; [PROP] `GET /productos?sectorId=` con un indicador de disponibilidad.

[APR, DEC-06] Antes de conectar, introducir una capa de repositorio en JavaScript nativo: una implementación local (la actual) y otra con API. Hoy las vistas leen `S` directamente y las acciones lo modifican de forma síncrona, por lo que habrá que añadir estados de carga, error y reintento. Ese trabajo **no se ha hecho**.

---

## E. Estrategia de migración [PROP]

No se ha migrado ni borrado nada.

### E.1 Contenido de `dulcepan.v1`

| Clave | Contenido | ¿Demo? | Destino |
|---|---|---|---|
| `v` | versión (1) | — | control de importación |
| `branches` | 3 sucursales | semilla | `sucursal` (nombres según DEC-07 por decidir) |
| `products` | 23 productos | semilla; no editable en la interfaz | `producto`, tras validar precios y costos |
| `stock` | existencias | semilla modificada por el uso | `existencia` + movimiento `carga_inicial`, tras **conteo físico** si es dato real |
| `customers` | 8 de ejemplo + altas | mezclado | `cliente` |
| `sales` | historial de ejemplo (46 días) + ventas | mezclado | `venta`, `venta_linea` |
| `orders` | 40 de ejemplo + creados | mezclado | `pedido`, líneas, historial |
| `moves` | hasta 60 | solo del uso | `movimiento_inventario` |
| `msgs` | hasta 40 simulados | solo del uso | no migrar; archivar |
| `drivers` | 2 nombres | semilla | `usuario` (repartidor) |
| `cnt` | contadores | — | referencia para secuencias |
| `ui` | rol, sucursal, pestaña | preferencia | no migrar |

El carrito, los filtros y los formularios (`U`) viven en memoria. Sectores, motivos y la matriz de requerimientos son constantes del código.

Existe además la clave `dulcepan.tema` (`claro` u `oscuro`): es una preferencia visual del navegador y no se migra.

### E.2 Cómo distinguir datos de ejemplo (heurísticas; verificar con la copia real)

| Dato | Indicio de que se creó al usar la app | Límite |
|---|---|---|
| Ventas | tienen las propiedades `cashIn` y `pts` (la semilla no) | vale solo si nadie editó el JSON |
| Clientes | `id` = `c` + marca de tiempo (la semilla usa `c1`–`c8`) | — |
| Pedidos | con semilla de ejemplo, `id` > 1073 (1034–1073 son de ejemplo); tras «Empezar limpio», todos | un pedido de ejemplo puede haberse avanzado o cancelado |
| Movimientos y mensajes | la semilla no genera ninguno | los antiguos se perdieron por el tope |

**Recomendación:** si el prototipo solo se usó para demostraciones, **no migrar transacciones**: arrancar con catálogos validados e inventario contado. La migración completa solo tiene sentido si hay datos reales; eso debe confirmarse.

### E.3 Procedimiento sin perder historial

1. **Inventariar orígenes.** Cada navegador y perfil tiene su propia copia; no se sincronizan.
2. **Congelar y copiar.** Cerrar las demás pestañas (CDN-11). Copiar el texto **crudo** de la clave a un archivo, **antes** de cualquier acción: un estado con `v` distinto de 1 se sustituye al primer guardado (CDN-13). Por ejemplo, en la consola del navegador: `copy(localStorage.getItem('dulcepan.v1'))`.
3. **Sellar** cada archivo con SHA-256, origen y fecha; conservarlo sin modificar. Contiene datos personales: restringir el acceso.
4. **Cargar a un área de preparación**, sin transformar.
5. **Validar:** estructura (CDN-10), referencias a productos, clientes y sucursales, cantidades, sumas y teléfonos duplicados. Reportar anomalías; **no corregir en silencio**.
6. **Asignar identificadores** nuevos conservando `origen_id` + `id_anterior`. Dos navegadores repiten números de venta y pedido: acordar la numeración visible antes de importar.
7. **Orden:** sucursales y sectores → roles y usuarios → productos → clientes → pedidos y líneas → ventas y líneas → movimientos → existencias iniciales → saldos de puntos.
8. **Transformar:** milisegundos de época a `timestamptz`; `driver` (nombre) a usuario; `hist` a `pedido_historial`; nombre del producto desde el catálogo exportado (no hay copia histórica).
9. **Enlazar venta y pedido:** no existe la referencia. Candidatos: canal `delivery`, misma sucursal, líneas y `fee`, y `ts` casi igual a `deliveredAt`. Dejar sin enlazar lo ambiguo. Los pedidos entregados de la semilla **no tienen venta**: no crearlas.
10. **Saldos:** el stock no puede reconstruirse desde los movimientos y los puntos de la semilla no cuadran con sus ventas. Importar ambos como **saldo inicial**; no recalcular ni reaplicar movimientos antiguos sobre el saldo.
11. **Conciliar** por origen: conteos, sumas de total, ITBIS y delivery, stock y puntos. Ensayar en una base de prueba, con reimportación idempotente.
12. **Aceptar y cortar.** Conservar la copia original; no borrar `localStorage` hasta que se apruebe la conciliación.

No regenerar la semilla para comparar: depende de la fecha y hora en que se ejecuta.

### E.4 Aislamiento por sucursal y relaciones

Sucursal es el eje de existencias, ventas, pedidos, movimientos y cajas. Un cliente no pertenece a una sucursal (tiene sector). La transferencia relaciona dos sucursales. Cada operación nueva debe registrar el usuario; los datos migrados no lo tienen y deben quedar como desconocido, sin atribuirlo.

---

## F. Decisiones pendientes antes de desarrollar

### F.1 Tecnología

| Decisión | Propuesta orientativa (no vinculante) | Motivo |
|---|---|---|
| Motor | PostgreSQL | transacciones, bloqueos de fila, restricciones y `numeric` exacto |
| Backend | Node.js con TypeScript, **o** la tecnología que domine quien lo desarrolle | mismo lenguaje que el frontend; DEC-03 asigna el backend a otro integrante |
| Autenticación | sesión en servidor con cookie `HttpOnly` | revocación sencilla en una aplicación web de un solo origen |
| Contrato | OpenAPI a partir de la sección C | acordar y probar antes de integrar |
| Despliegue | sin propuesta | faltan presupuesto, entorno, dominio, copias de seguridad y responsable |

### F.2 Reglas y diseño por confirmar

1. ¿La entrega es académica o habrá datos reales? ¿Hay algo que migrar?
2. Nombres de sucursales: actuales (Naco, Villa Mella, Herrera) o DEC-07 (Centro, Norte, Este).
3. Tabla sector → sucursal, cargos y SLA (RN-07, RN-14). ¿La Caja puede elegir una sucursal distinta de la del sector?
4. Estados del pedido: los 6 actuales o el flujo del Maestro §4.
5. Cancelación con recuperación y merma; incidencias, reintentos y máximo de intentos. ¿Puede cancelar el repartidor?
6. Precio de la venta de delivery: el del pedido o el vigente al entregar.
7. ¿Cuándo se reconoce la venta si hay prepago (RN-03)? Confirmar RN-01.
8. ITBIS: cálculo, redondeo y tratamiento del descuento y del delivery.
9. ¿El efectivo recibido es obligatorio?
10. Apertura y cierre de caja: ¿entra en el alcance? Definir turno y relación con las entregas cobradas.
11. Matriz de permisos final, en especial Cajero en Inventario y el Encargado de inventario.
12. Clientes: unicidad y formato del teléfono; registro propio en el portal; edición y baja; protección de datos personales.
13. Seguimiento público y su verificación (RN-11).
14. Mínimos por sucursal (RN-13).
15. Producción: relación entre elaboradas, aprovechables y merma.
16. Puntos: qué pasa ante una cancelación o corrección.
17. Numeración y nombre del comprobante (DEC-19).
18. Estrategia de identificadores, paginación, formato de error, sesión y zona horaria.
19. Funcionamiento sin conexión del repartidor (la matriz de la app lo marca parcial).
20. Carga esperada: el requisito de 50 ventas por minuto solo puede probarse con backend.
