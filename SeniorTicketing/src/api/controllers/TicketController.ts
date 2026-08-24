import { Request, Response, NextFunction } from 'express';
import { TicketService } from '../../services/TicketService';
import logger from '../../config/logger';

export class TicketController {
  private ticketService: TicketService;

  constructor() {
    this.ticketService = new TicketService();
  }

  // TypeScript'te Controller metotları "arrow function" olmalıdır ki 'this' bağlamı (sınıf referansı) kaybolmasın.
  public buyTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, user_id } = req.body;
      logger.info(`Bilet alma isteği: Kullanıcı ${user_id} -> Etkinlik ${event_id}`);
      
      const message = await this.ticketService.buyTicket({ event_id, user_id });
      
      res.status(200).json({ success: true, message });
    } catch (error: any) {
      // İş mantığından fırlatılan özel hatalarımız için (Bilet bitti vb.) status 400 (Bad Request) atayalım
      if (error.message.includes('tükendi') || error.message.includes('bulunamadı')) {
        error.statusCode = 400;
      }
      next(error); // Hatayı Merkezi Hata Yönetimi'ne (Middleware) fırlat
    }
  };
}
