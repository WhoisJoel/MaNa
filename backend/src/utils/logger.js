import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { env } from '../config/env.js';


const { combine, timestamp, errors, json, colorize, printf } = winston.format;

const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length
      ? `\n${JSON.stringify(meta, null, 2)}`
      : '';
    return `${timestamp} [${level}]: ${stack || message}${metaStr}`;
  })
);

const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
);


const transports = [];

if (env.NODE_ENV !== 'test') {
  transports.push(
    new winston.transports.Console({
      format: env.NODE_ENV === 'development' ? devFormat : prodFormat,
    })
  );
}

if (env.NODE_ENV === 'production') {
  transports.push(
    new DailyRotateFile({
      dirname:       env.LOG_DIR,
      filename:      'error-%DATE%.log',
      datePattern:   'YYYY-MM-DD',
      level:         'error',
      maxFiles:      '30d',
      maxSize:       '20m',
      format:        prodFormat,
      zippedArchive: true,
    }),
    new DailyRotateFile({
      dirname:       env.LOG_DIR,
      filename:      'combined-%DATE%.log',
      datePattern:   'YYYY-MM-DD',
      maxFiles:      '14d',
      maxSize:       '50m',
      format:        prodFormat,
      zippedArchive: true,
    })
  );
}


export const logger = winston.createLogger({
  level:            env.LOG_LEVEL,
  defaultMeta:      { service: 'api' },
  transports,
  exitOnError: false,
});

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION — shutting down', {
    error: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION — shutting down', {
    reason: reason instanceof Error ? reason.message : reason,
    stack:  reason instanceof Error ? reason.stack  : undefined,
  });
  process.exit(1);
});