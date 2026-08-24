import { TicketRepository } from '../repositories/TicketRepository';
import { BuyTicketDTO } from '../types';

export class TicketService {
  private ticketRepo: TicketRepository;

  // Dependency Injection (Bağımlılık Enjeksiyonu) Mantığı
  // Servis, veritabanı işlemlerini kendi yapmaz, Repository'e devreder.
  constructor() {
    this.ticketRepo = new TicketRepository();
  }

  public async buyTicket(data: BuyTicketDTO): Promise<string> {
    // Burada ekstra iş kuralları (Business Logic) eklenebilir. 
    // Örn: Kullanıcı banlı mı? Günde en fazla 2 bilet alabilir mi?
    
    // Her şey yolundaysa veritabanı katmanına emri ver
    await this.ticketRepo.buyTicketTransaction(data.event_id, data.user_id);
    
    return 'Bilet başarıyla satın alındı!';
  }
}
