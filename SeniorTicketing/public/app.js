async function buyTicket() {
  const userIdInput = document.getElementById('userId').value;
  const msgBox = document.getElementById('messageBox');
  const btn = document.getElementById('buyBtn');
  
  // Kutuyu her istek öncesi sıfırla
  msgBox.className = 'message-box hidden';
  msgBox.innerHTML = '';
  
  // Tuşu kilitle (Çifte tıklamayı önlemek için)
  btn.innerText = 'İşleniyor...';
  btn.disabled = true;

  try {
    // Kurumsal Backend API'mize (TypeScript ile yazdığımız rotaya) istek atıyoruz
    const response = await fetch('/api/tickets/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: 1, // Sistemde kayıtlı olan 1 numaralı konser (Tarkan)
        user_id: Number(userIdInput) // Zod şemamız Integer (sayı) beklediği için dönüştürüyoruz
      })
    });

    const data = await response.json();

    msgBox.classList.remove('hidden');

    if (response.ok) {
      // İşlem başarılı (Status 200)
      msgBox.classList.add('success');
      msgBox.innerHTML = `✅ ${data.message}`;
    } else {
      // Bir hata oluştu
      msgBox.classList.add('error');
      
      // Hata Zod (Validasyon) tarafından mı fırlatıldı?
      if (data.errors) {
        // Zod birden fazla hata fırlatabilir, biz ilkini ekrana basıyoruz
        msgBox.innerHTML = `⚠️ Validasyon Hatası: ${data.errors[0].message}`;
      } else {
        // Hata Service tarafından (Örn: Bilet Tükendi) mi fırlatıldı?
        msgBox.innerHTML = `❌ ${data.error}`;
      }
    }
  } catch (err) {
    // İnternet kopması vb. durumlar
    msgBox.classList.remove('hidden');
    msgBox.classList.add('error');
    msgBox.innerHTML = 'Sunucuya bağlanılamadı.';
  } finally {
    // İşlem bittiğinde tuşu geri aç
    btn.innerText = '🎫 Bilet Satın Al';
    btn.disabled = false;
  }
}
