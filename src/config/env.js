/**
 * Centralized environment validation and runtime configuration.
 * Fails fast on startup when critical database or signing secrets are missing.
 */
function loadConfig(env = process.env) {
  const jwtSecret = String(env.JWT_SECRET || '');
  const mongoUri = String(env.MONGODB_URI || '').trim();

  if (!mongoUri) {
    throw new Error('Missing MONGODB_URI environment variable');
  }
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
  }

  const nodeEnv = env.NODE_ENV || 'development';
  const configuredOrigins = String(env.FRONTEND_URL || 'https://hharshithkumar91-crypto.github.io')
    .split(',')
    .map((origin) => {
      const trimmed = origin.trim();
      if (!trimmed) return '';
      try {
        return new URL(trimmed).origin;
      } catch {
        return trimmed;
      }
    })
    .filter(Boolean);

  const devOrigins = nodeEnv !== 'production'
    ? ['http://localhost:5173', 'http://127.0.0.1:5173']
    : [];

  return {
    nodeEnv,
    port: Number.parseInt(env.PORT, 10) || 5000,
    mongoUri,
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
    allowedOrigins: [...new Set([...configuredOrigins, ...devOrigins])],
  };
}

module.exports = { loadConfig };
