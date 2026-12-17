const express = require('express');
const cors = require('cors');
const { PORT, CLIENT_ORIGIN, hasCustomJwtSecret } = require('./config/env');
const authRoutes = require('./routes/auth');
const fitRoutes = require('./routes/fit');

const app = express();

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SmartFit Backend API' });
});

app.use('/api/auth', authRoutes);
app.use('/api', fitRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

app.listen(PORT, () => {
  if (!hasCustomJwtSecret) {
    console.warn('Warning: JWT_SECRET not set in environment; using development fallback secret.');
  }
  console.log(`SmartFit backend listening on http://localhost:${PORT}`);
});
