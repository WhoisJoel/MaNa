import { env } from './config/env.js';

import express        from 'express';
import cors           from 'cors';
import helmet         from 'helmet';
import compression    from 'compression';

import { globalLimiter }  from './middleware/rateLimiter.js';
import { requestLogger }  from './middleware/requestLogger.js';
import { errorHandler }   from './middleware/errorHandler.js';
import { notFound }       from './middleware/notFound.js';
import router             from './routes/index.js';
import { logger }         from './utils/logger.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());

      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      logger.warn('CORS blocked request', { origin });
      callback(new Error(`Origin '${origin}' not allowed by CORS`));
    },
    methods:            ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders:     ['Content-Type', 'Authorization'],
    exposedHeaders:     ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
    credentials:        true,
    optionsSuccessStatus: 200,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.use((req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body)   sanitize(req.body);
  if (req.params) sanitize(req.params);

  next();
});

app.use(compression());

app.use(requestLogger);

app.use('/api', globalLimiter);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status:  'healthy',
    env:     env.NODE_ENV,
    uptime:  `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', router);

app.use(notFound);
app.use(errorHandler);

export default app;