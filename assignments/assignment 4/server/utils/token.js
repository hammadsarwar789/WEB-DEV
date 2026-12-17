// Creates the login token (JWT)
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const TOKEN_HOURS = Number(process.env.TOKEN_HOURS) || 2;

let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  // For development only: a new random secret on each start, so everyone must log in again
  JWT_SECRET = crypto.randomBytes(48).toString('hex');
  console.warn('JWT_SECRET is not set: using a random secret for this run');
}

function createToken(user) {
  return jwt.sign({ sub: user.id, name: user.name }, JWT_SECRET, { expiresIn: `${TOKEN_HOURS}h` });
}

module.exports = { JWT_SECRET, createToken };
