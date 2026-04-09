import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';


const handleMongooseCastError = (err) =>
  new AppError(`Invalid value for field '${err.path}': ${err.value}`, 400, 'INVALID_ID');

const handleMongooseDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(
    `A record with this ${field} already exists: '${err.keyValue[field]}'`,
    409,
    'DUPLICATE_KEY'
  );
};

const handleMongooseValidation = (err) => {
  const details = Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
  return new AppError('Database validation failed', 400, 'DB_VALIDATION_ERROR', details);
};

const handleJWTError = () =>
  new AppError('Invalid token. Please log in again.', 401, 'INVALID_TOKEN');

const handleJWTExpired = () =>
  new AppError('Your token has expired. Please log in again.', 401, 'TOKEN_EXPIRED');


const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    code: err.code,
    message: err.message,
    details: err.details,
    stack: err.stack, 
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  } else {
    console.error('UNHANDLED ERROR:', err);
    res.status(500).json({
      success: false,
      status: 'error',
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong. Please try again later.',
    });
  }
};


export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = err;
  if (err instanceof mongoose.Error.CastError) error = handleMongooseCastError(err);
  if (err.code === 11000) error = handleMongooseDuplicateKey(err);
  if (err instanceof mongoose.Error.ValidationError) error = handleMongooseValidation(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpired();

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};