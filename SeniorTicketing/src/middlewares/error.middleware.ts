import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

// Tüm hataların düştüğü merkezi hata yakalayıcı (Centralized Error Handling)
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`[Error] ${err.message} - Path: ${req.path}`);
  
  const status = err.statusCode || 500;
  const message = err.message || 'Sunucu içi hata (Internal Server Error)';
  
  res.status(status).json({ success: false, error: message });
};
