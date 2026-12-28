const os = require('os');
const env = require('./config/env');
const pool = require('./config/db');
const app = require('./app');

// Alamat IP lokal komputer, dipakai aplikasi di HP fisik / emulator.
function lanAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((net) => net && net.family === 'IPv4' && !net.internal)
    .map((net) => net.address);
}

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log(`Terhubung ke MySQL: ${env.db.database}@${env.db.host}:${env.db.port}`);
  } catch (err) {
    console.error(`Gagal terhubung ke MySQL (${err.code || err.message}).`);
    console.error('Pastikan MySQL di Laragon sudah aktif dan schema.sql sudah dijalankan.');
    process.exit(1);
  }

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`My Recipe API berjalan di http://localhost:${env.port}/api`);
    for (const ip of lanAddresses()) console.log(`  dari perangkat lain: http://${ip}:${env.port}/api`);
  });

  const shutdown = () => {
    server.close(() => pool.end().finally(() => process.exit(0)));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
