import { Router } from 'express';
import { z } from 'zod';
import { TicketController } from '../controllers/TicketController';
import { validate } from '../../middlewares/validate.middleware';

const router = Router();
const ticketController = new TicketController();

// Zod Doğrulama Şeması (Gelen veri tam olarak bu yapıda olmak ZORUNDA)
// Senior kodda backend, "Bana frontend kesin doğru veri yollar" diye düşünmez. Her şeyi denetler.
const buyTicketSchema = z.object({
  event_id: z.number().int().positive('Etkinlik ID pozitif tam sayı olmalıdır.'),
  user_id: z.number().int().positive('Kullanıcı ID pozitif tam sayı olmalıdır.')
});

// Route: POST /api/tickets/buy
// İstek geldiğinde sırasıyla:
// 1. Zod Validate Middleware'ine girer. Hatalı veri varsa anında engeller.
// 2. Eğer onaylanırsa TicketController içindeki buyTicket fonksiyonu çalışır.
router.post('/buy', validate(buyTicketSchema), ticketController.buyTicket);

export default router;
