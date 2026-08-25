import { useState, useEffect, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './App.css'

// Grafikte kullanılacak renk paleti (Neon/Canlı renkler)
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [aiResponse, setAiResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form stateleri
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Diğer');

  // Sayfa yüklendiğinde mevcut işlemleri arka plandan (Backend'den) getir
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/transactions');
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Veri çekme hatası", err);
    }
  };

  const analyzeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:5000/api/analyze');
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Bilinmeyen bir hata oluştu');
      
      setTransactions(data.transactions);
      setAiResponse(data.aiResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Yeni harcama eklendiğinde çalışacak fonksiyon
  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!desc || !amount) return;

    // Kullanıcı harcama veya gelir ekliyor olabilir, bunu kategoriye göre belirliyoruz.
    // Giderleri negatif (-), gelirleri pozitif (+) yapıyoruz.
    const finalAmount = category === 'Gelir' ? Math.abs(Number(amount)) : -Math.abs(Number(amount));

    try {
      const res = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: desc,
          amount: finalAmount,
          category
        })
      });
      if (res.ok) {
        // İşlem başarılıysa Formu temizle
        setDesc(''); setAmount(''); setCategory('Diğer');
        // Arayüzdeki listeyi ve grafiği güncellemek için işlemleri baştan çek
        fetchTransactions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Harcamaları kategoriye göre grupla (Dairesel Grafik için)
  const chartData = useMemo(() => {
    // Sadece giderleri al (Gelirleri grafikte göstermiyoruz)
    const expenses = transactions.filter(t => t.amount < 0);
    
    // Aynı kategorideki harcamaları topla (Örn: İki tane 'Yeme & İçme' varsa birleştir)
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + Math.abs(curr.amount);
      return acc;
    }, {});

    // Recharts kütüphanesinin istediği format olan [{name: 'Kategori', value: 100}] şekline çevir
    return Object.keys(grouped).map(key => ({
      name: key,
      value: grouped[key]
    }));
  }, [transactions]);

  return (
    <div className="app-container">
      <header>
        <h1>VibeFinance AI</h1>
        <p style={{color: '#a1a1aa'}}>Kişisel Yapay Zeka Bütçe Asistanınız</p>
      </header>

      {/* SOL SÜTUN: Form ve Yapay Zeka */}
      <div className="left-column">
        {/* YENİ: Harcama Ekleme Formu */}
        <div className="panel form-panel">
          <h2>➕ Yeni İşlem Ekle</h2>
          <form onSubmit={handleAddTransaction} className="tx-form">
            <input 
              type="text" 
              placeholder="Açıklama (Örn: Sinema bileti)" 
              value={desc} 
              onChange={e => setDesc(e.target.value)} 
              required 
            />
            <div className="form-row">
              <input 
                type="number" 
                placeholder="Tutar (₺)" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                required 
                min="1"
              />
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="Yeme & İçme">Yeme & İçme</option>
                <option value="Ulaşım">Ulaşım</option>
                <option value="Eğlence">Eğlence</option>
                <option value="Market">Market</option>
                <option value="Alışveriş">Alışveriş</option>
                <option value="Barınma">Barınma</option>
                <option value="Gelir">Gelir (Maaş vb.)</option>
                <option value="Diğer">Diğer</option>
              </select>
            </div>
            <button type="submit" className="btn-add">Ekle</button>
          </form>
        </div>

        {/* YAPAY ZEKA PANELİ */}
        <div className="panel">
          <h2>🧠 AI Analizi</h2>
          <button 
            className="btn-analyze" 
            onClick={analyzeData}
            disabled={loading}
          >
            {loading ? 'Yapay Zeka Düşünüyor... 🤔' : '✨ Harcamalarımı Analiz Et'}
          </button>

          {error && <div style={{color: '#ef4444', marginBottom: '1rem'}}>❌ {error}</div>}

          {aiResponse && (
            <div className="ai-response">
              <ReactMarkdown>{aiResponse}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* SAĞ SÜTUN: Grafik ve Liste */}
      <div className="right-column">
        
        {/* YENİ: Dairesel Grafik (Donut Chart) */}
        <div className="panel chart-panel">
          <h2>📊 Gider Dağılımı</h2>
          {chartData.length > 0 ? (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60} /* İçi boş olması için (Donut efekti) */
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} ₺`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{color: '#a1a1aa', textAlign: 'center'}}>Grafik için yeterli gider verisi yok.</p>
          )}
        </div>

        {/* İŞLEM LİSTESİ */}
        <div className="panel list-panel">
          <h2>💸 Son İşlemler</h2>
          {transactions.length === 0 ? (
            <p style={{color: '#a1a1aa'}}>Henüz işlem yok.</p>
          ) : (
            <ul className="tx-list">
              {/* Sadece son 8 işlemi göster (Liste çok uzayıp tasarımı bozmasın) */}
              {[...transactions].reverse().slice(0, 8).map((tx) => (
                <li key={tx.id} className="tx-item">
                  <div className="tx-info">
                    <span className="tx-desc">{tx.description}</span>
                    <span className="tx-date">{tx.category} • {tx.date}</span>
                  </div>
                  <span className={`tx-amount ${tx.amount < 0 ? 'amount-negative' : 'amount-positive'}`}>
                    {tx.amount < 0 ? '' : '+'}{tx.amount} ₺
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
