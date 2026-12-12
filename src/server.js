require('dotenv').config();
const mongoose = require('mongoose');
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

let config;
try {
  config = loadConfig();
} catch (err) {
  console.error('❌ Configuration error:', err.message);
  process.exit(1);
}

const app = createApp({ allowedOrigins: config.allowedOrigins });
let httpServer = null;

/** Closes the HTTP listener and MongoDB connection cleanly during host restarts. */
async function shutdown(signal) {
  console.log(`Received ${signal}; shutting down Mana Farming API cleanly...`);
  try {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('✅ MongoDB connected');
    httpServer = app.listen(config.port, () => {
      console.log(`🚀 Mana Farming API running on port ${config.port} (${config.nodeEnv})`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
