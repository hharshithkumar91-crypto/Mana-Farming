const { randomUUID } = require('node:crypto');

/**
 * Attaches a per-request correlation identifier (`req.id` and `X-Request-Id`)
 * so diagnostic server logs can trace errors without exposing private user data.
 */
function attachRequestId(req, res, next) {
  const incoming = typeof req.headers['x-request-id'] === 'string'
    ? req.headers['x-request-id'].trim().slice(0, 64)
    : '';
  const id = /^[A-Za-z0-9._-]+$/.test(incoming) ? incoming : randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
}

module.exports = attachRequestId;
