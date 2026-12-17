require('dotenv').config();

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET || 'smartfit-dev-secret-change-in-production';

module.exports = {
  PORT,
  CLIENT_ORIGIN,
  JWT_SECRET,
  hasCustomJwtSecret: Boolean(process.env.JWT_SECRET),
};
