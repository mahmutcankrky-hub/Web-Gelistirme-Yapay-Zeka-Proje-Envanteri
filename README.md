# 🏭 EcoCore MES — Sürdürülebilir Üretim, Stok, Kalite & SDG Dijital İkiz Platformu

**EcoCore MES**, üretim yapan endüstriyel tesislerin hammadde, yarı mamul ve mamul stoklarını denetlerken; aynı zamanda üretim süreçlerinin **Birleşmiş Milletler Sürdürülebilir Kalkınma Amaçları (SDG 9, 12, 13)** ve **AB Yeşil Mutabakat / Sınırda Karbon Düzenleme Mekanizması (CBAM)** uyumluluğunu gerçek zamanlı ölçen modern bir web uygulamasıdır.

---

## 🚀 Öne Çıkan Özellikler

* **Canlı Fabrika Dijital İkizi & Kriz Stres Testi:** 4 ana tesis istasyonunun (*Mal Kabul & Karantina, Hammadde Deposu, BOM Üretim Hattı, Döngüsel Atık & Sevkiyat*) anlık durumunu izler ve tedarik zinciri kesintisi veya karbon vergisi şoku senaryolarına karşı fabrikanın dayanma süresini (*Survival Days*) simüle eder.
* **Karantinalı Stok & Kalite Kontrol (RBAC):** Depoya giren her yeni malzeme otomatik olarak *Karantina* statüsünde açılır. Rol tabanlı yetkilendirme (*Fabrika Müdürü, Kalite Kontrol Mühendisi, Depo Operatörü*) ile kalite onayı verilmeyen hammaddelerin üretime girmesi engellenir.
* **BOM Ürün Ağacı & Çevresel Etki Denetimi:** Üretim emri başlatıldığında gerekli hammaddeler stoktan otomatik düşülür; üretilen partinin karbon ayak izi (`kg CO₂e`), enerji (`kWh`) ve su tüketimi (`Litre`) hesaplanarak AB CBAM ihracat eşiğiyle karşılaştırılır.
* **SDG "What-If" Dönüşüm Simülatörü & Döngüsel Ekonomi:** Geri dönüştürülmüş hammadde kullanımı, yenilenebilir enerji payı ve fire azaltma oranları simüle edilerek yıllık karbon kredisi kazancı ve canlı SDG skoru hesaplanır.
* **AB Dijital Ürün Pasaportu (DPP) & Lot İzlenebilirliği:** Her mamul için geriye dönük hammadde lot soy ağacını ve karbon verilerini içeren yazdırılabilir QR raf etiketi oluşturulur.
* **Değiştirilemez Denetim İzi (Audit Log) & CSV Raporlama:** Tüm hareketler kullanıcı rolü ve zaman damgasıyla kaydedilir ve tek tıkla Excel/CSV formatında dışa aktarılabilir.

---

## 🛠️ Kullanılan Teknolojiler

* **Frontend:** React, Vite
* **Stil & Arayüz:** Tailwind CSS v4, Lucide React Icons
* **Veri Kalıcılığı:** Tarayıcı `LocalStorage` API (Sunucu bağımlılığı olmadan kalıcı veri saklama)
* **Yayınlama:** GitHub & Netlify

---

## 💻 Kurulum ve Çalıştırma Adımları

Projeyi yerel bilgisayarınızda çalıştırmak için terminale sırasıyla şu komutları yazın:

```bash
# 1. Projeyi bilgisayarınıza indirin ve klasöre girin
git clone [https://github.com/KULLANICI_ADINIZ/ecocore-mes.git](https://github.com/KULLANICI_ADINIZ/ecocore-mes.git)
cd ecocore-mes

# 2. Gerekli paketleri yükleyin
npm install

# 3. Uygulamayı yerel sunucuda başlatın
npm run dev
```

Kurulum tamamlandıktan sonra tarayıcınızda `http://localhost:5173` adresini açarak uygulamayı kullanabilirsiniz.

---

## 🤖 Yapay Zeka Kullanım Süreci

Bu proje **Yapay Zeka Destekli Web Geliştirme** metodolojisiyle geliştirilmiştir. Süreç boyunca **Gemini** yapay zeka asistanından aşağıdaki aşamalarda aktif olarak faydalanılmıştır:

1. **Planlama ve Veri Mimarisi:** Endüstriyel stok denetimi ile BM Sürdürülebilir Kalkınma Amaçları (SDG) metriklerini birleştiren veri modellerinin (`initialData.js`) ve ürün ağacı (BOM) kurgusunun tasarlanması.
2. **Bileşen ve Arayüz Geliştirme:** React bileşenlerinin, Tailwind CSS tabanlı kurumsal koyu tema arayüzünün, `Cmd/Ctrl + K` komut paleti ve What-If simülatörü algoritmalarının oluşturulması.
3. **Hata Ayıklama (Debugging):** PostCSS/Tailwind yapılandırma hatalarının tespiti ve çözümü.
4. **Dokümantasyon:** Kurulum adımlarının ve teknik proje dokümantasyonunun yapılandırılması.
