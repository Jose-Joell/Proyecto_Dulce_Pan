const { randomUUID } = require('node:crypto');
const { clientes, sectores } = require('../data/mock.data');

function error(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message,
            details: []
        }
    });
}

function listarClientes(req, res) {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);
    const q = String(req.query.q || '').toLowerCase();

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        return error(
            res, 400,
            'PAGINACION_INVALIDA',
            'Los valores de paginación no son válidos.'
        );
    }

    let resultado = clientes.filter(cliente =>
        cliente.nombre.toLowerCase().includes(q) ||
        cliente.telefono.includes(q)
    );

    const inicio = (page - 1) * pageSize;

    return res.json({
        items: resultado.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: resultado.length
    });
}

function crearCliente(req, res) {
    const {
        nombre,
        telefono,
        direccion,
        sector_id
    } = req.body || {};

    if (
        typeof nombre !== 'string' ||
        !nombre.trim() ||
        typeof telefono !== 'string' ||
        !telefono.trim() ||
        typeof direccion !== 'string' ||
        !direccion.trim() ||
        !sector_id
    ) {
        return error(
            res, 400,
            'CAMPOS_REQUERIDOS',
            'Nombre, teléfono, dirección y sector son obligatorios.'
        );
    }

    const telefonoLimpio = telefono.replace(/\D/g, '');

    if (telefonoLimpio.length < 10 || telefonoLimpio.length > 15) {
        return error(
            res, 400,
            'TELEFONO_INVALIDO',
            'El teléfono debe contener entre 10 y 15 dígitos.'
        );
    }

    const sector = sectores.find(
        s => s.id === Number(sector_id) && s.activo
    );

    if (!sector) {
        return error(
            res, 400,
            'SECTOR_INVALIDO',
            'El sector seleccionado no existe.'
        );
    }

    const existe = clientes.some(
        c => c.telefono.replace(/\D/g, '') === telefonoLimpio
    );

    if (existe) {
        return error(
            res, 409,
            'CLIENTE_DUPLICADO',
            'Ya existe un cliente con ese teléfono.'
        );
    }

    const cliente = {
        id: randomUUID(),
        nombre: nombre.trim(),
        telefono: telefonoLimpio,
        direccion: direccion.trim(),
        sector_id: sector.id,
        anio_alta: new Date().getFullYear(),
        saldo_puntos: 0
    };

    clientes.push(cliente);

    return res.status(201).json(cliente);
}

// Perfil propio: asociación temporal de la cuenta de demostración.
function miPerfil(req, res) {
    const id = req.usuario.cliente_id || (req.usuario.login === 'cliente' ? 'c1' : null);
    const cliente = clientes.find(c => c.id === id);
    if (!cliente) return error(res, 404, 'PERFIL_NO_ENCONTRADO', 'No existe un perfil asociado.');
    return res.json(cliente);
}

module.exports = {
    miPerfil,
    listarClientes,
    crearCliente
};