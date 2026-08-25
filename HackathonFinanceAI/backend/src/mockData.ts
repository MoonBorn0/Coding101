export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
}

// Hackathon için hızlı ve gerçekçi Mock (Sahte ama test edilebilir) veriler.
export const transactions: Transaction[] = [
  { id: '1', date: '2026-08-01', description: 'Starbucks', amount: -120, category: 'Yeme & İçme' },
  { id: '2', date: '2026-08-03', description: 'Netflix', amount: -150, category: 'Eğlence' },
  { id: '3', date: '2026-08-05', description: 'Maaş', amount: 35000, category: 'Gelir' },
  { id: '4', date: '2026-08-08', description: 'Trendyol', amount: -2500, category: 'Alışveriş' },
  { id: '5', date: '2026-08-10', description: 'Kira', amount: -12000, category: 'Barınma' },
  { id: '6', date: '2026-08-12', description: 'Uber', amount: -450, category: 'Ulaşım' },
  { id: '7', date: '2026-08-15', description: 'Starbucks', amount: -120, category: 'Yeme & İçme' },
  { id: '8', date: '2026-08-18', description: 'Steam Oyun', amount: -800, category: 'Eğlence' },
  { id: '9', date: '2026-08-20', description: 'Migros', amount: -1200, category: 'Market' },
  { id: '10', date: '2026-08-22', description: 'Starbucks', amount: -120, category: 'Yeme & İçme' },
];
