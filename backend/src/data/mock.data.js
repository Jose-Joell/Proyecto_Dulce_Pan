const sucursales = [
    { id: 1, nombre: 'Naco', activo: true },
    { id: 2, nombre: 'Villa Mella', activo: true },
    { id: 3, nombre: 'Herrera', activo: true }
];

const sectores = [
    { id: 1, nombre: 'Naco', sucursal_id: 1, cargo_delivery: 100, activo: true },
    { id: 2, nombre: 'Piantini', sucursal_id: 1, cargo_delivery: 100, activo: true },
    { id: 3, nombre: 'Bella Vista', sucursal_id: 1, cargo_delivery: 120, activo: true },
    { id: 4, nombre: 'Villa Mella', sucursal_id: 2, cargo_delivery: 150, activo: true },
    { id: 5, nombre: 'Sabana Perdida', sucursal_id: 2, cargo_delivery: 150, activo: true },
    { id: 6, nombre: 'Los Mina', sucursal_id: 3, cargo_delivery: 150, activo: true },
    { id: 7, nombre: 'Herrera', sucursal_id: 3, cargo_delivery: 150, activo: true },
    { id: 8, nombre: 'Las Caobas', sucursal_id: 3, cargo_delivery: 170, activo: true }
];

function producto(id, nombre, categoria, precio, costo, stock_minimo) {
    return {
        id,
        nombre,
        categoria,
        precio,
        costo,
        stock_minimo,
        activo: true
    };
}

const productos = [
    producto('p01', 'Pan de agua', 'Pan', 8, 4, 80),
    producto('p02', 'Pan sobao', 'Pan', 12, 6, 60),
    producto('p03', 'Pan de mantequilla', 'Pan', 10, 5, 60),
    producto('p04', 'Pan integral (funda)', 'Pan', 70, 38, 15),
    producto('p05', 'Croissant', 'Pan', 60, 28, 25),
    producto('p06', 'Mallorca', 'Pan', 55, 27, 20),

    producto('p07', 'Quipe', 'Salado', 45, 20, 40),
    producto('p08', 'Pastelito de pollo', 'Salado', 40, 19, 40),
    producto('p09', 'Pastelito de carne', 'Salado', 40, 19, 40),
    producto('p10', 'Empanadilla de queso', 'Salado', 45, 22, 30),
    producto('p11', 'Sándwich jamón y queso', 'Salado', 120, 75, 15),

    producto('p12', 'Tres leches (porción)', 'Dulce', 120, 48, 20),
    producto('p13', 'Flan (porción)', 'Dulce', 90, 34, 16),
    producto('p14', 'Brazo gitano (porción)', 'Dulce', 100, 42, 14),
    producto('p15', 'Churro relleno', 'Dulce', 50, 22, 30),
    producto('p16', 'Bizcocho de zanahoria (porción)', 'Dulce', 110, 58, 12),
    producto('p17', 'Alfajor', 'Dulce', 35, 19, 30),
    producto('p18', 'Cake de vainilla entero', 'Dulce', 900, 610, 4),

    producto('p19', 'Café pequeño', 'Bebida', 40, 9, 50),
    producto('p20', 'Café con leche', 'Bebida', 60, 16, 50),
    producto('p21', 'Chocolate caliente', 'Bebida', 70, 24, 30),
    producto('p22', 'Jugo de naranja', 'Bebida', 80, 46, 25),
    producto('p23', 'Agua 500 ml', 'Bebida', 40, 22, 60)
];

const repartidores = [
    { id: 1, nombre: 'Jhonny', activo: true },
    { id: 2, nombre: 'Yeison', activo: true }
];

const usuarios = [
    { id: 1, nombre: 'Don Rafael', login: 'dueno', rol: 'dueno', activo: true },
    { id: 2, nombre: 'Mariela', login: 'cajera', rol: 'cajera', activo: true },
    { id: 3, nombre: 'Jhonny', login: 'jhonny', rol: 'repartidor', activo: true },
    { id: 4, nombre: 'Yeison', login: 'yeison', rol: 'repartidor', activo: true },
    { id: 5, nombre: 'Luis', login: 'contador', rol: 'contador', activo: true },
    { id: 6, nombre: 'Carmen Pérez', login: 'cliente', rol: 'cliente', activo: true }
];

const clientes = [
    {
        id: 'c1',
        nombre: 'Carmen Pérez',
        telefono: '809-555-0142',
        direccion: 'C/ Fantino Falcó #45',
        sector_id: 1,
        anio_alta: 2018,
        saldo_puntos: 0
    }
];

module.exports = {
    sucursales,
    sectores,
    productos,
    repartidores,
    clientes,
    usuarios
};