const { productos, sucursales } = require('./mock.data');

const ventas = [];
const pedidos = [];
const movimientos = [];
const actividades = [];

const existencias = sucursales.flatMap(sucursal =>
    productos.map(producto => ({
        sucursal_id: sucursal.id,
        producto_id: producto.id,
        cantidad: producto.stock_minimo * 3,
        stock_minimo: producto.stock_minimo
    }))
);

module.exports = {
    ventas,
    pedidos,
    movimientos,
    actividades,
    existencias
};