# DulcePan — Contrato Backend y Base de Datos

**Estado:** Backend y frontend integrados con datos temporales.

**Tecnologías:** Node.js, Express, JavaScript y MySQL.

**Fecha de actualización:** 1 de diciembre de 2026.

## 1. Introducción

El backend de DulcePan cuenta con 34 rutas API implementadas que permiten realizar las principales operaciones del sistema de gestión de la panadería.

Actualmente, las operaciones utilizan datos temporales almacenados en memoria. El siguiente paso consiste en conectar los controladores con una base de datos MySQL para almacenar la información de manera permanente.

## 2. Convenciones de la API

- URL de desarrollo: `http://localhost:3001/api`.
- Formato de intercambio: JSON.
- Fechas: ISO 8601.
- Zona horaria del negocio: America/Santo_Domingo.
- Autenticación temporal: Bearer Token.
- Paginación: `?page=1&pageSize=20`.
- Respuesta de listados: `{ items, page, pageSize, total }`.
- Formato de errores: `{ error: { code, message, details } }`.

### Códigos HTTP principales

| Código | Significado |
|---|---|
| 200 | Operación correcta |
| 201 | Registro creado |
| 400 | Datos incorrectos |
| 401 | Usuario no autenticado |
| 403 | Acceso denegado |
| 404 | Registro no encontrado |
| 409 | Conflicto de información |
| 500 | Error interno |
| 503 | Servicio no disponible |

## 3. Rutas implementadas

### 3.1. Autenticación

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| POST | `/auth/login` | login, password | Token y usuario |
| POST | `/auth/logout` | Token | Confirmación |
| GET | `/auth/me` | Token | Usuario actual |

### 3.2. Catálogos

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/sucursales` | Paginación | Sucursales |
| GET | `/sectores` | Paginación | Sectores y cargos |
| GET | `/productos` | categoria, q, paginación | Productos sin costo interno |
| GET | `/repartidores` | Paginación | Repartidores |

### 3.3. Ventas

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| POST | `/ventas` | sucursal_id, cliente_id, metodo_pago, efectivo_recibido, lineas | Venta registrada |
| GET | `/ventas` | sucursal_id, paginación | Listado de ventas |
| GET | `/ventas/:id` | ID de venta | Detalle de venta |

Cada elemento de `lineas` contiene `producto_id` y `cantidad`.

### 3.4. Pedidos y entregas

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/pedidos` | estado, sucursal_id, paginación | Listado de pedidos |
| GET | `/pedidos/:id` | ID | Detalle del pedido |
| POST | `/pedidos` | cliente_id, nombre_contacto, telefono, direccion, sector_id, metodo_pago, lineas | Pedido creado |
| PATCH | `/pedidos/:id/estado` | estado | Pedido actualizado |
| PATCH | `/pedidos/:id/repartidor` | repartidor_id | Pedido actualizado |
| POST | `/pedidos/:id/cancelacion` | motivo | Pedido cancelado |
| POST | `/pedidos/:id/incidencias` | descripcion | Incidencia registrada |
| GET | `/mi-ruta` | Token, paginación | Entregas asignadas |
| GET | `/mis-pedidos` | Token, paginación | Pedidos del cliente |
| POST | `/seguimiento` | codigo, telefono | Estado y datos básicos del pedido |

### 3.5. Inventario

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/inventario` | sucursal_id, paginación | Existencias |
| GET | `/inventario/movimientos` | sucursal_id, paginación | Movimientos |
| POST | `/inventario/movimientos` | sucursal_id, producto_id, tipo, cantidad, motivo | Movimiento y existencia actual |
| POST | `/inventario/transferencias` | producto_id, sucursal_id, sucursal_destino_id, cantidad | Transferencia y existencias |
| GET | `/inventario/sugerencias` | Paginación | Sugerencias de reposición |
| POST | `/inventario/sugerencias/aplicaciones` | sugerencia_id | Transferencia aplicada |

Los tipos de movimiento manual son entrada, salida y merma.

### 3.6. Clientes

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/clientes` | q, paginación | Listado de clientes |
| POST | `/clientes` | nombre, telefono, direccion, sector_id | Cliente registrado |
| GET | `/mi-perfil` | Token de cliente | Objeto del cliente asociado a la sesión |
| GET | `/disponibilidad` | Token de cliente, sucursal_id opcional, paginación | Listado de sucursal_id, producto_id y cantidad |

Las dos rutas nuevas requieren el rol `cliente`. `/mi-perfil` devuelve el objeto del cliente directamente y responde 404 si no existe un perfil asociado. `/disponibilidad` devuelve el formato de listado paginado, sin costos internos ni movimientos de inventario. La gestión general de clientes (GET y POST `/clientes`) requiere los roles `dueno` o `cajera`.

### 3.7. Reportes

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/reportes/resumen` | Token | Indicadores generales |
| GET | `/reportes/ventas` | desde, hasta, sucursal_id, metodo_pago, paginación | Reporte de ventas |
| GET | `/reportes/ventas.csv` | desde, hasta, sucursal_id, metodo_pago | Archivo CSV |

Los filtros de fecha utilizan el formato AAAA-MM-DD.

### 3.8. Actividades

| Método | Ruta | Datos de entrada | Respuesta |
|---|---|---|---|
| GET | `/actividades` | tipo, usuario_id, paginación | Historial de actividades |

### Ruta adicional de diagnóstico

`GET /api/health` permite comprobar que el servidor está funcionando. No forma parte de las 34 rutas de negocio.

## 4. Roles y permisos actuales

| Módulo | Dueño | Cajera | Repartidor | Contador | Cliente |
|---|---|---|---|---|---|
| Catálogos | Sí | Sí | Sí | Sí | Sí |
| Crear ventas | Sí | Sí | No | No | No |
| Consultar ventas | Sí | Sí | No | Sí | No |
| Administrar pedidos | Sí | Sí | Limitado | No | Limitado |
| Inventario | Sí | Sí | No | No | No |
| Gestión de clientes | Sí | Sí | No | No | No |
| Mi perfil y disponibilidad | No | No | No | No | Sí |
| Mi ruta | No | No | Sí | No | No |
| Mis pedidos | No | No | No | No | Sí |
| Reportes | Sí | No | No | Sí | No |
| Actividades | Sí | No | No | No | No |

Los códigos internos de los roles son `dueno`, `cajera`, `repartidor`, `contador` y `cliente`.

El repartidor solamente puede consultar sus pedidos asignados, registrar incidencias y realizar los cambios de estado autorizados.

El cliente puede crear pedidos y consultar sus propios pedidos.

Actualmente los catálogos y el seguimiento público no requieren autenticación. Las rutas de gestión de clientes están protegidas por autenticación y roles; el cliente solo puede consultar su perfil asociado. Se requieren pruebas adicionales de autorización antes de utilizar datos reales.

## 5. Tablas propuestas para MySQL

### 5.1. sucursal

Campos:

- id
- nombre
- activo

### 5.2. rol

Campos:

- id
- codigo

### 5.3. usuario

Campos:

- id
- nombre
- login
- password_hash
- rol_id
- sucursal_id
- cliente_id
- activo

### 5.4. producto

Campos:

- id
- nombre
- categoria
- precio
- costo
- stock_minimo
- activo

### 5.5. sector

Campos:

- id
- nombre
- sucursal_id
- cargo_delivery
- activo

### 5.6. cliente

Campos:

- id
- nombre
- telefono
- direccion
- sector_id
- anio_alta
- saldo_puntos

### 5.7. existencia

Campos:

- sucursal_id
- producto_id
- cantidad
- stock_minimo

Se recomienda una clave primaria compuesta por sucursal_id y producto_id.

### 5.8. venta

Campos:

- id
- numero
- creado_en
- sucursal_id
- cliente_id
- pedido_id
- usuario_id
- canal
- metodo_pago
- total
- descuento
- cargo_delivery
- itbis
- efectivo_recibido
- cambio
- puntos_ganados
- sesion_caja_id (opcional, para una futura ampliación)

### 5.9. venta_linea

Campos:

- id
- venta_id
- producto_id
- nombre_producto
- cantidad
- precio_unitario
- costo_unitario

### 5.10. pedido

Campos:

- id
- codigo
- creado_en
- sucursal_id
- cliente_id
- nombre_contacto
- telefono
- direccion
- sector_id
- subtotal
- cargo_delivery
- total
- metodo_pago
- repartidor_id
- estado
- motivo_cancelacion
- entregado_en
- version

La venta asociada puede consultarse mediante el campo pedido_id de la tabla venta.

### 5.11. pedido_linea

Campos:

- id
- pedido_id
- producto_id
- nombre_producto
- cantidad
- precio_unitario
- costo_unitario

### 5.12. pedido_historial

Campos:

- id
- pedido_id
- estado
- ocurrido_en
- usuario_id
- nota

### 5.13. movimiento_inventario

Campos:

- id
- creado_en
- tipo
- producto_id
- sucursal_id
- sucursal_destino_id
- cantidad
- motivo
- costo_unitario
- usuario_id
- venta_id
- pedido_id

### 5.14. incidencia_entrega

Campos:

- id
- pedido_id
- descripcion
- creado_en
- usuario_id

### 5.15. bitacora

Campos:

- id
- tipo
- descripcion
- creado_en
- usuario_id

### Tablas para futuras ampliaciones

- produccion
- sesion_caja
- puntos_movimiento

Los repartidores pueden representarse mediante usuarios con el rol repartidor. El equipo debe acordar cómo relacionar sus identificadores con los datos temporales actuales.

## 6. Relaciones principales

| Tabla principal | Tabla relacionada | Relación |
|---|---|---|
| rol | usuario | Uno a muchos |
| sucursal | usuario | Uno a muchos |
| sucursal | sector | Uno a muchos |
| sucursal | existencia | Uno a muchos |
| producto | existencia | Uno a muchos |
| sector | cliente | Uno a muchos |
| cliente | venta | Uno a muchos |
| cliente | pedido | Uno a muchos |
| sucursal | venta | Uno a muchos |
| sucursal | pedido | Uno a muchos |
| venta | venta_linea | Uno a muchos |
| pedido | pedido_linea | Uno a muchos |
| pedido | pedido_historial | Uno a muchos |
| pedido | incidencia_entrega | Uno a muchos |
| pedido | venta | Uno a cero o una |
| producto | movimiento_inventario | Uno a muchos |
| usuario | bitacora | Uno a muchos |
| usuario repartidor | pedido | Uno a muchos |

Se recomienda utilizar claves foráneas, índices, restricciones de unicidad y el motor InnoDB.

## 7. Tipos de datos recomendados

| Información | Tipo MySQL |
|---|---|
| Identificadores numéricos | BIGINT |
| Identificadores UUID | CHAR(36) |
| Nombres | VARCHAR |
| Descripciones | TEXT |
| Teléfonos | VARCHAR |
| Precios e importes | DECIMAL(12,2) |
| Cantidades | INT |
| Fechas | DATETIME |
| Estados activos | TINYINT(1) |
| Contraseñas cifradas mediante hash | VARCHAR(255) |

Actualmente el backend utiliza identificadores numéricos, códigos como p01 y c1, y UUID generados automáticamente.

Antes de crear las tablas definitivas se debe acordar una estrategia de identificadores y adaptar los controladores cuando sea necesario.

## 8. Reglas de negocio

1. El backend calcula los precios y totales de las operaciones.
2. No se permiten ventas o pedidos con inventario insuficiente.
3. Las ventas descuentan automáticamente los productos del inventario.
4. Los pedidos reservan mercancía al momento de su creación.
5. Al entregar un pedido se genera una venta automáticamente.
6. No se debe descontar nuevamente la mercancía al entregar un pedido.
7. La cancelación devuelve la mercancía reservada una sola vez, según la política provisional actual.
8. Las transferencias descuentan mercancía de una sucursal y la agregan a otra.
9. Los clientes reciben puntos según el importe de sus compras.
10. Los movimientos importantes generan registros de actividades.
11. Los precios de una venta por delivery conservan los valores registrados en el pedido.
12. Las ventas, pedidos y movimientos históricos no deben eliminarse físicamente.

Las operaciones relacionadas con ventas, pedidos, cancelaciones, transferencias y puntos deberán ejecutarse mediante transacciones SQL.

También se recomienda implementar controles de concurrencia e idempotencia para evitar operaciones duplicadas.

## 9. Estados de los pedidos

El flujo implementado es:

recibido → preparando → listo → ruta → entregado.

Un pedido también puede pasar al estado cancelado cuando corresponda.

Los pedidos entregados o cancelados no pueden cancelarse nuevamente.

## 10. Configuración de MySQL

La conexión está preparada en:

`src/config/database.js`

La librería utilizada es mysql2/promise.

El archivo `.env` deberá contener las siguientes variables:

- PORT=3001
- NODE_ENV=development
- FRONTEND_ORIGIN=http://127.0.0.1:5500
- DB_HOST=localhost
- DB_PORT=3306
- DB_USER=usuario_mysql
- DB_PASSWORD=contraseña_mysql
- DB_NAME=dulcepan

El compañero encargado de la base de datos deberá completar los valores reales.

El archivo `.env` no debe compartirse ni subirse al repositorio. Se debe utilizar `.env.example` como plantilla.

## 11. Archivos que deberán conectarse con MySQL

| Archivo | Información utilizada |
|---|---|
| auth.controller.js | Usuarios y roles |
| catalogos.controller.js | Productos, sucursales, sectores y repartidores |
| clientes.controller.js | Clientes |
| ventas.controller.js | Ventas, líneas, existencias y puntos |
| pedidos.controller.js | Pedidos, historial, incidencias y ventas |
| inventario.controller.js | Existencias y movimientos |
| reportes.controller.js | Ventas, pedidos, existencias y movimientos |
| actividades.controller.js | Bitácora y usuarios |

Los archivos que contienen los datos temporales son:

- src/data/mock.data.js
- src/data/operaciones.data.js

Estos archivos deberán sustituirse progresivamente por consultas a MySQL, manteniendo las rutas y los formatos de respuesta acordados.

## 12. Orden recomendado de integración

1. Crear la base de datos y las tablas.
2. Definir las claves primarias y foráneas.
3. Insertar los catálogos iniciales.
4. Configurar las credenciales de conexión.
5. Comprobar la conexión con MySQL.
6. Conectar los catálogos.
7. Conectar usuarios, roles y clientes.
8. Conectar inventario.
9. Conectar ventas.
10. Conectar pedidos y entregas.
11. Conectar reportes y actividades.
12. Repetir las pruebas funcionales.
13. Verificar nuevamente el frontend ya integrado, conservando las rutas y formatos de respuesta.

Las consultas deben utilizar parámetros para evitar inyecciones SQL.

## 13. Pruebas realizadas

Se realizaron pruebas funcionales mediante PowerShell para comprobar:

- Inicio y cierre de sesión.
- Consulta de catálogos.
- Registro y consulta de clientes.
- Registro de ventas.
- Cálculo de totales y cambio.
- Actualización de inventario.
- Transferencias de mercancía.
- Sugerencias de reposición.
- Creación y entrega de pedidos.
- Cancelación de pedidos.
- Registro de incidencias.
- Seguimiento de pedidos.
- Consulta de pedidos del cliente.
- Consulta de ruta vacía del repartidor.
- Reportes de ventas.
- Generación de archivos CSV.
- Historial de actividades.

También se realizaron pruebas desde el navegador: acceso de los seis usuarios, ventas, inventario, registro de clientes, portal del cliente con catálogo y carrito, creación de pedidos, asignación y entrega por repartidor y visualización de reportes. El usuario confirmó el funcionamiento de los módulos probados. La descarga CSV desde la interfaz y el contador de entregas realizadas no se verificaron de forma independiente.

Estas pruebas fueron realizadas utilizando datos temporales, no una base de datos real.

## 14. Decisiones pendientes de confirmar

- Identificadores definitivos de las tablas.
- Nombres definitivos de las sucursales.
- Política de devolución de mercancía y merma.
- Reglas fiscales definitivas del ITBIS.
- Confirmación de pagos en las entregas.
- Apertura y cierre de caja.
- Permisos por sucursal.
- Permisos de inventario para cajeros.
- Protección del seguimiento público.
- Política definitiva de puntos.

## 15. Limitaciones actuales

- Los datos se eliminan al reiniciar el servidor.
- La autenticación utiliza usuarios y contraseñas de demostración.
- Las sesiones se almacenan temporalmente en memoria.
- La identidad del cliente de demostración está asociada a c1.
- Las rutas de gestión de clientes ya requieren autenticación y roles; faltan pruebas negativas de acceso y permisos por sucursal.
- Los pagos y el ITBIS son simulados.
- Los reportes financieros son estimados.
- Faltan pruebas adicionales de permisos y concurrencia, y verificar el contador de entregas realizadas del repartidor.
- Los gráficos históricos del panel todavía no están desarrollados completamente.
- La conexión efectiva con MySQL está pendiente.
- El frontend está integrado y servido desde `public/`. Debe volver a probarse tras conectar MySQL.
- Los reportes muestran ventas de productos separadas del delivery, mientras el backend calcula ITBIS sobre el total con delivery; queda pendiente unificar las bases de cálculo y la utilidad.
- La exportación CSV fue probada desde la API; falta confirmar la descarga desde la interfaz.

## 16. Conclusión

El backend de DulcePan cuenta con las 34 rutas de negocio implementadas y una estructura organizada para continuar con la integración.

La configuración de conexión no sustituye la implementación de persistencia. Se propone que el encargado de MySQL asuma la creación del esquema, consultas parametrizadas, transacciones, autenticación definitiva (hash de contraseñas y sesiones), asociación de usuarios con clientes y repartidores, y pruebas de integración. El equipo debe confirmar esta distribución y las reglas fiscales pendientes. Mantener las 34 rutas y sus formatos de respuesta; si se requiere un cambio, acordarlo antes de modificar el frontend.

El objetivo de este documento es facilitar el trabajo del encargado de la base de datos, permitiendo conectar MySQL sin tener que volver a desarrollar todas las rutas y la lógica básica del sistema.
