import { connectDB } from './config/db.js';
import { env }       from './config/env.js';
import { logger }    from './utils/logger.js';
import app           from './app.js';

let server;
let isShuttingDown = false;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(env.PORT, () => {
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      logger.info(`  Server started successfully`);
      logger.info(`  ENV:  ${env.NODE_ENV}`);
      logger.info(`  PORT: ${env.PORT}`);
      logger.info(`  URL:  http://localhost:${env.PORT}/api`);
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });

    registerShutdownHandlers();let server;

  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.warn(`${signal} received — starting graceful shutdown`);

  const forceExitTimeout = setTimeout(() => {
    logger.error('Graceful shutdown timed out after 15s — forcing exit');
    process.exit(1);
  }, 15_000);

  forceExitTimeout.unref();

  try {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) {
          logger.error('Error closing HTTP server', { error: err.message });
          return reject(err);
        }
        logger.info('HTTP server closed — no longer accepting connections');
        resolve();
      });
    });

    logger.info('Graceful shutdown complete');
    clearTimeout(forceExitTimeout);
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', { error: error.message });
    process.exit(1);
  }
};

const registerShutdownHandlers = () => {
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('SIGUSR2', () => shutdown('SIGUSR2'));
};

startServer();