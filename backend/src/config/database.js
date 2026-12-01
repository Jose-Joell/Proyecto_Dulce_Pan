// Pool MySQL listo para usar cuando el compañero entregue la BD y credenciales.
// No se abre conexión al importar este módulo.
const mysql = require('mysql2/promise');
function createPool() {
  const required = ['DB_HOST', 'DB_USER', 'DB_NAME'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Faltan variables de entorno MySQL: ${missing.join(', ')}`);
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    timezone: 'Z'
  });
}
module.exports = { createPool };
