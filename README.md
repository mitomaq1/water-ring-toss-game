# Water Ring Toss - Retro Handheld Game

Tarayıcı tabanlı, klasik Water Ring Tosh el oyununun modern bir yeniden yapılmışı.

## 🎮 Oyun Hakkında

Water Ring Tosh, 1970'lerde popüler olan bir el oyunudur. Oyuncular, su dolu bir kapsül içindeki renkli halkaları, su jetleri kullanarak yukarı doğru iter ve halkaları alttaki peg'lere takmaya çalışır.

### 🎯 Amaç

Tüm halkaları peg'lere takarak oyunu tamamlamak!

### 🕹️ Özellikler

- **Gerçekçi Su Fiziği**: Düşük yerçekimi ve yüksek sürtünme ile su altında hareket simülasyonu
- **Torus Halka Geometrisi**: İçi boş halkalar - peg'lerin içinden geçebilir
- **Su Jeti Mekanizması**: Sol ve sağ jetler ile turbülans efekti
- **Retro Konsol Tasarımı**: Klasik sarı plastik kasa görünümü
- **Skor ve Seviye Sistemi**: Artan zorluk ve puanlama
- **Mobil Uyumlu**: Dokunma kontrolleri ve responsive tasarım

## 🚀 Kurulum ve Çalıştırma

### Yöntem 1: Python HTTP Server (Önerilen)

1. Proje dizinine gidin:
   ```bash
   cd water-ring-toss-game
   ```

2. Python server'ı başlatın:
   ```bash
   python server.py
   ```

3. Tarayıcıda açın:
   ```
   http://localhost:8080
   ```

### Yöntem 2: Doğrudan Açma

1. `index.html` dosyasını doğrudan tarayıcıda açın
2. Modern tarayıcılar ES6 modülleri desteklemektedir

## 🎮 Kontroller

### Klavye
- **Sol Ok**: Sol su jeti
- **Sağ Ok**: Sağ su jeti
- **Boşluk**: Duraklat/Devam ettir
- **R**: Oyunu sıfırla

### Mouse
- **Sol Buton**: Sol su jeti
- **Sağ Buton**: Sağ su jeti
- **Start**: Oyunu başlat
- **Pause**: Duraklat/Devam ettir
- **Reset**: Oyunu sıfırla

### Dokunma (Mobil)
- **Ekranın Sol Yarısı**: Sol su jeti
- **Ekranın Sağ Yarısı**: Sağ su jeti
- **Butonlar**: Oyun kontrolleri

## 🏗️ Teknoloji

- **HTML5 Canvas**: Oyun renderlemesi
- **Matter.js**: 2D fizik motoru
- **Vanilla JavaScript**: Oyun mantığı
- **CSS3**: Retro konsol görünümü ve animasyonlar

## 📁 Proje Yapısı

```
water-ring-toss-game/
├── index.html                    # Ana HTML dosyası
├── css/
│   ├── main.css                 # Ana stiller
│   ├── console.css              # Konsol görünümü
│   └── effects.css              # Su ve animasyon efektleri
├── js/
│   ├── main.js                  # Oyun başlatıcı
│   ├── config/
│   │   └── gameConfig.js        # Oyun ayarları
│   ├── engine/
│   │   ├── gameEngine.js        # Ana oyun motoru
│   │   ├── physics.js           # Fizik ayarları
│   │   └── renderer.js          # Canvas render
│   ├── objects/
│   │   ├── ring.js              # Halka nesnesi
│   │   ├── peg.js               # Peg nesnesi
│   │   ├── waterJet.js          # Su jeti nesnesi
│   │   └── bubble.js            # Baloncuk nesnesi
│   ├── systems/
│   │   ├── input.js             # Kontroller
│   │   ├── gameState.js         # Oyun durumu
│   │   ├── scoreSystem.js       # Skor yönetimi
│   │   └── effects.js           # Görsel efektler
│   └── utils/
│       ├── vectors.js           # Vektör hesaplamaları
│       └── helpers.js           # Yardımcı fonksiyonlar
├── server.py                    # Basit HTTP server
└── README.md                   # Bu dosya
```

## 🎨 Görsel Özellikler

### Retro Konsol Tasarımı
- Sarı plastik kasa görünümü
- Merkezi "cam" su penceresi
- LED tarzı skor göstergeleri
- Sol ve sağ fiziksel butonlar
- Hoparlör ızgarası detayı

### Su Efektleri
- Gerçekçi su dalgalanması
- Baloncuk animasyonları
- Su jeti partikül efektleri
- Halka parlama efektleri

## 🎮 Oyun Mekanikleri

### Fizik Parametreleri
- **Yerçekimi**: 0.001 (suyun kaldırma kuvveti)
- **Hava Sürtünmesi**: 0.1 (yüksek su direnci)
- **Sıçrama**: 0.3 (düşük - suyun sönümleme etkisi)
- **Sürtünme**: 0.8 (yüksek - hızlı duruş)

### Su Jeti Sistemi
- **Güç**: 0.008 (ana kuvvet)
- **Turbülans**: 0.002 (rastgele yatay kuvvet)
- **Menzil**: 150px (etki mesafesi)
- **Baloncuk Oluşturma**: %30 olasılık

### Skor Sistemi
- **Her Halka**: 100 puan
- **Combo Sistemi**: Artımlı skorlar
- **Seviye Geçişi**: Tüm halkalar peg'te takılınca
- **Güç Azalması**: Her seviyede %10

## 🔧 Geliştirici Bilgileri

### Tarayıcı Uyumluluğu
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Performans Optimizasyonları
- FPS limiti: 60 FPS
- Maksimum baloncuk: 20
- Çarpışma optimizasyonu
- Render optimizasyonu

### Hata Ayıklama
Konsolda geliştirici kısayolları:
```javascript
debug.game()      // Oyun durumunu göster
debug.physics()  // Fizik motorunu göster
debug.render()   // Renderer durumunu göster
debug.score()    // Skor durumunu göster
debug.effects()  // Efektleri göster

// Kısayollar
shortcuts.reset()      // Oyunu sıfırla
shortcuts.pause()      // Oyunu duraklat
shortcuts.start()      // Oyunu başlat
shortcuts.screenshot() // Ekran görüntüsü al
```

## 🐛 Hata Çözümü

### Yaygın Sorunlar
1. **Oyun Başlamıyor**: Tarayıcı konsolunu kontrol et
2. **Halkalar Hareket Etmiyor**: Matter.js yüklemesini kontrol et
3. **Kontroller Çalışmıyor**: JavaScript hatalarını kontrol et
4. **Performans Düşük**: Tarayıcı donanımını kontrol et

### Çözüm Adımları
1. Tarayıcı konsolunu aç (F12)
2. Hata mesajlarını kontrol et
3. Network sekmesinde Matter.js yüklemesini doğrula
4. Cache temizle ve sayfayı yenile

## 🎯 Oyun Stratejileri

### Başlangıç İçin İpuçları
1. **Hafif Basın**: Halkaları yavaşça yukarı it
2. **Peg Konumu**: Halkaları peg'lerin üzerine doğru yönlendir
3. **Turbülansı Kullanın**: Rastgele hareketlerden faydalan
4. **Combo Kazanın**: Ardışık skorlar için bonus alın

### İleri Seviye İçin Stratejiler
1. **Güç Yönetimi**: Düşük güçte daha dikkatli olun
2. **Halka Önceli**: En zor halkaları önce alın
3. **Zamanlama**: Jet zamanlaması önemli

## 📱 Mobil Uyumluluk

### Dokunma Kontrolleri
- Ekranın sol/sağ yarısı bölünmüş
- Multi-touch desteği
- Dokunma geri bildirimi
- Buton boyutları optimizasyonu

### Responsive Tasarım
- Canvas otomatik boyutlandırma
- Mobil için optimize edilmiş arayüz
- Portre ve manzara mod desteği

## 🏆 Başarımlar

- **First Ring**: İlk halkayı skorlayın
- **Combo Master**: 5x combo yapın
- **High Scorer**: 1000 puan ulaşın
- **Perfect Level**: Seviyeyi halka kaybetmede geçin
- **Speed Demon**: 10 saniye içinde 3 halka skorlayın

## 🔄 Güncellemeler

### Versiyon 1.0.0
- ✅ Temel oyun motoru
- ✅ Matter.js fizik entegrasyonu
- ✅ Retro konsol tasarımı
- ✅ Mobil uyumluluk
- ✅ Skor ve seviye sistemi

### Gelecek Planlar
- 🔄 Ses efektleri
- 🔄 Partikül sistemi geliştirme
- 🔄 Çok oyuncu desteği
- 🔄 Farklı oyun modları
- 🔄 Leaderboard sistemi

## 📄 Lisans

Bu proje MIT Lisansı altında dağıtılmaktadır. Öğrenme, değiştirme ve dağıtma serbesttir.

## 🤝 Katkıda Bulunma

Hata bildirmek, özellik önermek veya katkıda bulunmak için:

1. Bu repoyu fork edin
2. Yeni bir branch oluşturun (`feature/özellik-adı`)
3. Değişikliklerinizi yapın
4. Pull request oluşturun

## 📞 İletişim

Sorularınız veya geri bildiriminiz için:
- GitHub Issues: [Proje Issues]
- E-posta: [geliştirici e-postası]

---

**Water Ring Toss** - Klasik oyunun modern yeniden doğuşu! 🎮🌊