import { Request, Response, NextFunction } from 'express';

interface ErrorWithStatus extends Error {
  statusCode?: number;
}

export const errorHandler = (
  error: ErrorWithStatus,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Произошла ошибка:', {
    message: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  let statusCode = error.statusCode || 500;
  let message = error.message || 'Внутренняя ошибка сервера';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Ошибка валидации';
  }

  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Неверный формат ID';
  }

  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Внутренняя ошибка сервера';
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack
    })
  });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Маршрут не найден',
    message: `Не удается выполнить ${req.method} ${req.originalUrl}`
  });
};
