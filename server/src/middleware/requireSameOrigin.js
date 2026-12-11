function requireSameOrigin(req, res, next) {
  const allowedOrigin = new URL(process.env.CLIENT_URL || 'http://localhost:5173').origin;
  if (req.get('origin') !== allowedOrigin) {
    return res.status(403).json({ error: 'Request origin is not allowed' });
  }
  return next();
}

module.exports = requireSameOrigin;
