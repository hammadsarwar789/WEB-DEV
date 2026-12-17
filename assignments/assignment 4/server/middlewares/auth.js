// Auth check for protected routes: reads "Authorization: Bearer <token>", verifies the token
// and puts the user in req.user. Any problem -> 401.
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../utils/token');

module.exports = async function auth(req, res, next) {
  const [scheme, token] = (req.header('Authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ detail: 'Please log in to continue' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET); // checks the signature and the expiry time
  } catch (err) {
    return res.status(401).json({ detail: 'Your login is invalid or has expired, please log in again' });
  }

  const user = await User.findById(payload.sub);
  if (!user) return res.status(401).json({ detail: 'This account no longer exists' });

  req.user = user;
  next();
};
