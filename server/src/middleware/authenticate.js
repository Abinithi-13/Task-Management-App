const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getAuthConfig } = require('../config/auth');

async function authenticate(req, res, next) {
  const token = req.cookies?.accessToken;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  let payload;
  try {
    const { secret, issuer, audience } = getAuthConfig();
    payload = jwt.verify(token, secret, {
      algorithms: ['HS256'],
      issuer,
      audience,
    });
  } catch (_error) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  try {
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    req.user = { id: String(user._id), name: user.name, email: user.email };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authenticate;
