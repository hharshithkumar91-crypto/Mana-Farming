const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const attachRequestId = require('./middleware/requestId');
const authRoutes = require('./routes/auth');
const pricesRoutes = require('./routes/prices');
const advisorRoutes = require('./routes/advisor');
const scanRoutes = require('./routes/scan');
const schemesRoutes = require('./routes/schemes');
const marketRoutes = require('./routes/market');
const ordersRoutes = require('./routes/orders');
const aiRoutes = require('./routes/ai');
const messagesRoutes = require('./routes/messages');
const farmsRoutes = require('./routes/farms');
const harvestsRoutes = require('./routes/harvests');
const profitRoutes = require('./routes/profit');
const waterRoutes = require('./routes/water');
const iotRoutes = require('./routes/iot');
const traceabilityRoutes = require('./routes/traceability');
const demandsRoutes = require('./routes/demands');
const researchRoutes = require('./routes/research');
const feedbackRoutes = require('./routes/feedback');
const adminRoutes = require('./routes/admin');

/**
 * Builds and returns the configured Express application without starting the HTTP server.
 * Keeping app construction separate from server startup allows isolated API and middleware tests.
 */
function createApp({ allowedOrigins = [] } = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(attachRequestId);
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  app.use(apiLimiter);

  app.use('/v1/auth', authRoutes);
  app.use('/v1/prices', pricesRoutes);
  app.use('/v1/advisor', advisorRoutes);
  app.use('/v1/scan', scanRoutes);
  app.use('/v1/schemes', schemesRoutes);
  app.use('/v1/products', marketRoutes);
  app.use('/v1/orders', ordersRoutes);
  app.use('/v1/ai', aiRoutes);
  app.use('/v1/messages', messagesRoutes);
  app.use('/v1/farms', farmsRoutes);
  app.use('/v1/harvests', harvestsRoutes);
  app.use('/v1/market', profitRoutes);
  app.use('/v1/water', waterRoutes);
  app.use('/v1/iot', iotRoutes);
  app.use('/v1/traceability', traceabilityRoutes);
  app.use('/v1/demands', demandsRoutes);
  app.use('/v1/research', researchRoutes);
  app.use('/v1/feedback', feedbackRoutes);
  app.use('/v1/admin', adminRoutes);

  app.get('/health', (_, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? 'ok' : 'degraded',
      app: 'Mana Farming API v1',
      database: connected ? 'connected' : 'disconnected',
    });
  });

  app.use((_, res) => res.status(404).json({ error: 'Route not found' }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    // Record safe diagnostic fields only; avoid logging bodies containing passwords or tokens.
    console.error('[api-error]', {
      requestId: req.id,
      method: req.method,
      path: req.path,
      message: err.message,
    });

    const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Submitted data is invalid', requestId: req.id });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A record with this information already exists', requestId: req.id });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid identifier or value', requestId: req.id });
    }

    return res.status(status).json({
      error: status >= 500 ? 'Internal server error' : (err.message || 'Request failed'),
      requestId: req.id,
    });
  });

  return app;
}

module.exports = { createApp };
