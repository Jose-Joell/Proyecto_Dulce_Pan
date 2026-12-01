const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const apiRoutes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/errors');

const app = express();

// Seguridad básica
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'", "'unsafe-inline'"],
            scriptSrcAttr: ["'unsafe-inline'"]
        }
    }
}));

// Configuración de CORS
app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || true,
    credentials: true
}));

// Permitir solicitudes JSON
app.use(express.json({ limit: '1mb' }));

// Verificar funcionamiento del backend
app.get('/api/health', (_req, res) => {
    res.json({
        ok: true,
        service: 'DulcePan API',
        timestamp: new Date().toISOString()
    });
});

// Rutas de la API
app.use('/api', apiRoutes);

// Servir el frontend
app.use(express.static(path.join(__dirname, '../public')));

// Manejo de errores
app.use(notFound);
app.use(errorHandler);

module.exports = app;