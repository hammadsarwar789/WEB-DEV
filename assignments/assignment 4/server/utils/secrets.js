// Secrets for signing JWTs and the session cookie.
// Set LAMA_JWT_SECRET / LAMA_SESSION_SECRET on the host if you can. If they are not set in production,
// a secret is derived from the MongoDB connection string (which is itself secret), so the app
// still has stable, private keys on hosts without a "generate secret" button (e.g. Vercel).
const crypto = require('crypto');
const config = require('./config');

const isProduction = process.env.NODE_ENV === 'production';
const cache = {};

function getSecret(key) {
  if (cache[key]) return cache[key];
  let value = config.get(key);
  const isDefault = !value || /change-me/.test(value);
  if (isDefault && isProduction) {
    const uri = config.get('mongoURI');
    if (/^mongodb(\+srv)?:\/\/(localhost|127\.0\.0\.1)/.test(uri)) {
      throw new Error(`Set LAMA_${key === 'jwtSecret' ? 'JWT' : 'SESSION'}_SECRET (or LAMA_MONGO_URI) in production.`);
    }
    value = crypto.createHmac('sha256', uri).update(`lama-store:${key}`).digest('hex');
  }
  cache[key] = value;
  return value;
}

module.exports = { getSecret };
