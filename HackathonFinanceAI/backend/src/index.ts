import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { analyzeFinances } from './aiController';
import { transactions } from './mockData';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Yapay Zeka analiz rotası (Hem verileri getirir hem LLM'i çalıştırır)
app.get('/api/analyze', analyzeFinances);

// [YENİ] Sadece mevcut işlemleri getiren rota (Sayfa açıldığında grafik için lazım)
app.get('/api/transactions', (req, res) => {
  res.json(transactions);
});

// [YENİ] Manuel Harcama Ekleme (Frontend Formundan gelen veri)
app.post('/api/transactions', (req, res) => {
  const { description, amount, category } = req.body;
  
  if (!description || !amount || !category) {
    res.status(400).json({ error: 'Lütfen tüm alanları doldurun.' });
    return;
  }

  const newTx = {
    id: String(transactions.length + 1),
    date: new Date().toISOString().split('T')[0], // Bugünün tarihi
    description,
    amount: Number(amount),
    category
  };

  transactions.push(newTx); // Veriyi hafızadaki diziye ekle
  res.status(201).json({ success: true, transaction: newTx });
});

app.listen(port, () => {
  console.log(`🤖 AI Finans Backend'i http://localhost:${port} adresinde çalışıyor.`);
});
