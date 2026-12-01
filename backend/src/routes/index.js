const express = require('express');
const catalogos = require('../controllers/catalogos.controller');
const clientes = require('../controllers/clientes.controller');
const auth = require('../controllers/auth.controller');
const { autenticar, permitirRoles } = require('../middlewares/auth');
const ventas = require('../controllers/ventas.controller');
const inventario = require('../controllers/inventario.controller');
const pedidos = require('../controllers/pedidos.controller');
const reportes = require('../controllers/reportes.controller');
const actividades = require('../controllers/actividades.controller');

const router = express.Router();

// Autenticación
router.post('/auth/login', auth.login);
router.post('/auth/logout', autenticar, auth.logout);
router.get('/auth/me', autenticar, auth.me);

// Catálogos
router.get('/sucursales', catalogos.listarSucursales);
router.get('/sectores', catalogos.listarSectores);
router.get('/productos', catalogos.listarProductos);
router.get('/repartidores', catalogos.listarRepartidores);

// Caja y ventas
router.post('/ventas',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    ventas.crearVenta
);

router.get('/ventas',
    autenticar,
    permitirRoles('dueno', 'cajera', 'contador'),
    ventas.listarVentas
);

router.get('/ventas/:id',
    autenticar,
    permitirRoles('dueno', 'cajera', 'contador'),
    ventas.obtenerVenta
);

// Pedidos y portal
// Pedidos y portal
router.get('/pedidos',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    pedidos.listarPedidos
);

router.get('/pedidos/:id',
    autenticar,
    permitirRoles('dueno', 'cajera', 'cliente', 'repartidor'),
    pedidos.obtenerPedido
);

router.post('/pedidos',
    autenticar,
    permitirRoles('dueno', 'cajera', 'cliente'),
    pedidos.crearPedido
);

router.patch('/pedidos/:id/estado',
    autenticar,
    permitirRoles('dueno', 'cajera', 'repartidor'),
    pedidos.cambiarEstado
);

router.patch('/pedidos/:id/repartidor',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    pedidos.asignarRepartidor
);

router.post('/pedidos/:id/cancelacion',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    pedidos.cancelarPedido
);

router.post('/pedidos/:id/incidencias',
    autenticar,
    permitirRoles('dueno', 'cajera', 'repartidor'),
    pedidos.registrarIncidencia
);

router.get('/mi-ruta',
    autenticar,
    permitirRoles('repartidor'),
    pedidos.miRuta
);

router.get('/mis-pedidos',
    autenticar,
    permitirRoles('cliente'),
    pedidos.misPedidos
);

router.post('/seguimiento', pedidos.seguimiento);

// Inventario
router.get('/inventario',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.consultar
);

router.get('/inventario/movimientos',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.listarMovimientos
);

// Funciones de inventario pendientes
router.post('/inventario/movimientos',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.crearMovimiento
);

router.post('/inventario/transferencias',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.transferir
);

router.get('/inventario/sugerencias',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.sugerencias
);

router.post('/inventario/sugerencias/aplicaciones',
    autenticar,
    permitirRoles('dueno', 'cajera'),
    inventario.aplicarSugerencia
);
// Clientes
router.get('/clientes', autenticar, permitirRoles('dueno', 'cajera'), clientes.listarClientes);
router.post('/clientes', autenticar, permitirRoles('dueno', 'cajera'), clientes.crearCliente);

router.get('/mi-perfil', autenticar, permitirRoles('cliente'), clientes.miPerfil);
router.get('/disponibilidad', autenticar, permitirRoles('cliente'), inventario.disponibilidad);

// Reportes
// Reportes
router.get('/reportes/resumen',
    autenticar,
    permitirRoles('dueno', 'contador'),
    reportes.resumen
);

router.get('/reportes/ventas',
    autenticar,
    permitirRoles('dueno', 'contador'),
    reportes.reporteVentas
);

router.get('/reportes/ventas.csv',
    autenticar,
    permitirRoles('dueno', 'contador'),
    reportes.exportarCsv
);

// Actividades
router.get('/actividades',
    autenticar,
    permitirRoles('dueno'),
    actividades.listarActividades
);

module.exports = router;