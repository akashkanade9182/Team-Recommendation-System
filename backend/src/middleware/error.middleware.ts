import { NextFunction, Request, Response } from 'express';
import { AppError, DatabaseUnavailableError } from '../utils/errors';

export const notFoundMiddleware = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
};

export const errorMiddleware = (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  const appError =
    error instanceof AppError
      ? error
      : error instanceof Error && error.message === 'Database service is currently unavailable'
        ? new DatabaseUnavailableError()
        : new AppError('Unexpected server error');

  res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    code: appError.code
  });
};

