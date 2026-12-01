const { randomBytes } = require('node:crypto');
const { usuarios } = require('../data/mock.data');
const { sesiones } = require('../middlewares/auth');

function login(req, res) {
    const { login, password } = req.body || {};

    if (process.env.NODE_ENV !== 'development') {
        return res.status(503).json({
            error: {
                code: 'AUTH_NO_CONFIGURADA',
                message: 'La autenticación de prueba está deshabilitada.',
                details: []
            }
        });
    }

    const usuario = usuarios.find(
        u => u.login === login && u.activo
    );

    if (!usuario || password !== 'DulcePanDemo2026') {
        return res.status(401).json({
            error: {
                code: 'CREDENCIALES_INVALIDAS',
                message: 'Usuario o contraseña incorrectos.',
                details: []
            }
        });
    }

    const token = randomBytes(32).toString('hex');

    sesiones.set(token, {
        usuario,
        expira: Date.now() + 60 * 60 * 1000
    });

    return res.json({
        mensaje: 'Sesión iniciada correctamente.',
        token,
        usuario
    });
}

function logout(req, res) {
    sesiones.delete(req.token);

    return res.json({
        mensaje: 'Sesión cerrada correctamente.'
    });
}

function me(req, res) {
    return res.json({
        usuario: req.usuario
    });
}

module.exports = {
    login,
    logout,
    me
};