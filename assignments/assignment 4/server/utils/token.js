const jwt = require('jsonwebtoken');
const { getSecret } = require('./secrets');

// Same payload shape for every API login: { user: { id, role } }, valid for 10 hours
function makeToken(user) {
  return jwt.sign({ user: { id: user.id, role: user.role } }, getSecret('jwtSecret'), { expiresIn: '10h' });
}

// What we send back about a user (never the password hash)
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { makeToken, publicUser };
