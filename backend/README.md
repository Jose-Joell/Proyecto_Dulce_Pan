# DulcePan – Backend

## Descripción

DulcePan es un sistema de gestión para una panadería que permite administrar productos, clientes, ventas, pedidos, entregas, inventario y reportes desde una misma plataforma.

El backend fue desarrollado utilizando Node.js y Express. Su función es recibir las solicitudes del frontend, validar la información, realizar las operaciones correspondientes y devolver los resultados.

## Tecnologías utilizadas

- Node.js.
- Express.
- JavaScript.
- MySQL2.
- Dotenv.
- CORS.
- Helmet.
- Nodemon.

## Instalación

1. Abrir la carpeta backend en Visual Studio Code.
2. Abrir una terminal.
3. Ejecutar `npm install`.
4. Crear el archivo `.env` tomando como referencia `.env.example`.
5. Ejecutar `npm run dev`.

El puerto predeterminado es 3000. Durante las pruebas se utilizó el puerto 3001.

Para utilizar el puerto 3001 desde PowerShell:

`$env:PORT="3001"`

`npm run dev`

Para comprobar el funcionamiento del servidor:

`http://localhost:3001/api/health`

## Acceso a la aplicación

Con el servidor iniciado, abrir `http://localhost:3001` en el navegador. Express sirve el frontend desde `public/index.html`; `public/api.js` realiza las solicitudes a `/api` en el mismo origen. No es necesario iniciar Live Server.

### Usuarios de demostración

| Nombre | Login | Rol |
|---|---|---|
| Don Rafael | dueno | Dueño |
| Mariela | cajera | Cajera |
| Jhonny | jhonny | Repartidor |
| Yeison | yeison | Repartidor |
| Luis | contador | Contador |
| Carmen Pérez (Sra. Pérez) | cliente | Cliente |

Contraseña común de demostración: `DulcePanDemo2026`. Solo para el entorno local de desarrollo; no utilizar con datos reales. Seleccionar el usuario en el menú Vista e introducir la contraseña.

## Módulos desarrollados

- Autenticación y roles de usuarios.
- Catálogos de productos, sucursales, sectores y repartidores.
- Gestión de clientes.
- Registro y consulta de ventas.
- Gestión de pedidos y entregas.
- Control de inventario.
- Reportes de ventas.
- Exportación de reportes CSV.
- Historial de actividades.
- Portal del cliente: perfil, disponibilidad, carrito, creación y consulta de pedidos.

## Estructura del proyecto

- `src/config`: configuración de la base de datos.
- `src/controllers`: lógica de las operaciones del sistema.
- `src/data`: datos temporales utilizados durante las pruebas.
- `src/middlewares`: autenticación, permisos y manejo de errores.
- `src/routes`: rutas de la API.
- `src/app.js`: configuración de Express.
- `server.js`: inicio del servidor.
- `docs`: documentación técnica del proyecto.
- `public/index.html`: interfaz integrada.
- `public/api.js`: cliente HTTP de la API.

## Base de datos

El sistema está preparado para utilizar MySQL mediante la librería mysql2.

Actualmente utiliza datos temporales en memoria para permitir las pruebas sin depender de una base de datos instalada.

La configuración de conexión se encuentra en `src/config/database.js`.

## Estado del proyecto

Se implementaron 34 rutas de negocio, además de `/api/health`. El frontend está integrado con la API. Se realizaron pruebas mediante PowerShell y el navegador, incluyendo ventas, pedidos, inventario, clientes, reportes, acceso de los seis usuarios y entregas asignadas.

Queda pendiente conectar los controladores con MySQL, implementar la autenticación definitiva y completar las pruebas de seguridad y permisos. Los datos y sesiones se pierden al reiniciar el servidor. Los reportes son estimaciones: queda por unificar el tratamiento del delivery, ITBIS y utilidad entre interfaz y API. La generación CSV se probó desde la API; la descarga desde la interfaz y el contador de entregados hoy requieren verificación específica.

## Entrega al encargado de MySQL

El backend y la interfaz de demostración ya están integrados. Se propone que el encargado de MySQL cree las tablas, configure la conexión, sustituya los datos temporales por consultas parametrizadas y transacciones, implemente la autenticación definitiva y repita las pruebas, conservando el contrato HTTP. Esta distribución debe acordarse entre los integrantes. No basta con cambiar las credenciales de `.env`.

Compartir el código, `package.json`, `package-lock.json`, `.env.example` y la documentación. No compartir `.env`, tokens, datos reales ni `node_modules`.

## Documentación técnica

Consultar el archivo `docs/CONTRATO_API_Y_BD.md` para conocer las rutas, las tablas propuestas y las reglas de integración.
