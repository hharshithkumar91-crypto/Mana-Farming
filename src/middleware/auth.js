const jwt = require('jsonwebtoken');

module.exports = function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!req.user.id || !req.user.role) return res.status(401).json({ error: 'Invalid authentication token' });
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
};
