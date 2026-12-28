const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Foto resep dapat dibuka melalui /uploads/<nama-file>.
// Nama file dibuat acak sehingga tidak dapat ditebak.
app.use(
  '/uploads',
  express.static(env.uploadDir, { index: false, dotfiles: 'deny', fallthrough: true }),
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
