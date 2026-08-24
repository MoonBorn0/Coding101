import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import logger from '../config/logger';

// Dışarıdan gelen veriyi (Örn: bilet alma isteği) Zod şeması ile santimine kadar doğrular.
export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Body içindeki veriyi şemaya göre test et
      await schema.parseAsync(req.body);
      next(); // Sorun yoksa bir sonraki aşamaya (Controller'a) geç
    } catch (error) {
      if (error instanceof ZodError) {
        logger.warn(`Validasyon hatası: ${JSON.stringify(error.errors)}`);
        return res.status(400).json({ success: false, errors: error.errors });
      }
      next(error);
    }
  };
};
