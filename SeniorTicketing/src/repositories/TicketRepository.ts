import { pool } from '../config/db';

export class TicketRepository {
  // SENIOR SEVİYESİ: Transaction (Kilitleme) Kullanımı
  // Eğer iki kişi aynı anda son 1 bileti almaya çalışırsa, bu yapı sayesinde sadece biri alabilir.
  public async buyTicketTransaction(eventId: number, userId: number): Promise<void> {
    const client = await pool.connect(); // Havuzdan özel bir bağlantı al
    try {
      await client.query('BEGIN'); // İşlemi Başlat (Zamanı durdur)

      // 1. Etkinliğin bilet sayısını kontrol et ve o satırı KİLİTLE (FOR UPDATE)
      // FOR UPDATE: Bu işlem bitene kadar başka hiçbir işlem bu satırı okuyamaz/değiştiremez!
      const eventRes = await client.query(
        'SELECT available_tickets FROM events WHERE id = $1 FOR UPDATE',
        [eventId]
      );

      if (eventRes.rows.length === 0) throw new Error('Etkinlik bulunamadı');
      
      const available = eventRes.rows[0].available_tickets;
      if (available <= 0) throw new Error('Üzgünüz, biletler tükendi!');

      // 2. Bileti sat (Kullanıcıya kaydet)
      await client.query(
        'INSERT INTO tickets (event_id, user_id) VALUES ($1, $2)',
        [eventId, userId]
      );

      // 3. Etkinliğin mevcut bilet sayısını 1 düşür
      await client.query(
        'UPDATE events SET available_tickets = available_tickets - 1 WHERE id = $1',
        [eventId]
      );

      await client.query('COMMIT'); // İşlemi Onayla ve kilidi kaldır
    } catch (error) {
      await client.query('ROLLBACK'); // Hata olursa işlemi İPTAL ET (Sanki hiç yaşanmamış gibi)
      throw error;
    } finally {
      client.release(); // Bağlantıyı havuza geri bırak (Yoksa sunucu çöker)
    }
  }
}
