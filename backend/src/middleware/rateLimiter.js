import rateLimit from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const limitReachedHandler = (req, res, next, options) => {
  next(
    new AppError(
      options.message,
      429,
      'RATE_LIMIT_EXCEEDED'
    )
  );
};

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many requests from this IP. Please try again in 15 minutes.',
  handler: limitReachedHandler,
});

export const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many write operations. Please try again in 1 hour.',
  handler: limitReachedHandler,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,                   
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
  handler: limitReachedHandler,
  skipSuccessfulRequests: true,
});