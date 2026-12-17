const jwt = require('jsonwebtoken');
const { getSecret } = require('../utils/secrets');

// JWT check for the admin REST API: token in the "x-auth-token" header, and role must be admin
module.exports = function (req, res, next) {
  const token = req.header('x-auth-token');
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, getSecret('jwtSecret'));
    if (decoded.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied: Admin only' });
    }
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};
