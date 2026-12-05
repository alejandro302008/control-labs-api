
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';
import { DomainError } from '../errors/domain.errors';

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'type' in err &&
    err.type === 'entity.parse.failed'
  ) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo JSON está malformado.'
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message
    });
    return;
  }

  // Errores del repositorio Prisma
  if (err instanceof DomainError) {
    res.status(400).json({
      success: false,
      error: err.message,
      code: err.code
    });
    return;
  }

  // Errores conocidos de PostgreSQL
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = err.code;

    if (code === '23505') {
      res.status(409).json({
        success: false,
        error: 'Ya existe un registro con esos datos.'
      });
      return;
    }

    if (code === '23503' || code === '23514' || code === '23502') {
      res.status(400).json({
        success: false,
        error: 'Los datos enviados incumplen una restricción de la base de datos.'
      });
      return;
    }
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};
