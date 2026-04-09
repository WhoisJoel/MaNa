import { ZodError } from 'zod';
import { ValidationError } from '../utils/AppError.js';

export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues ?? error.errors ?? [];
        const details = issues.map((e) => ({
          field:   e.path.join('.'),
          message: e.message,
          code:    e.code,
        }));
        return next(new ValidationError('Validation failed', details));
      }
      next(error);
    }
  };
};