export const GAME_CONFIG = {
    // Canvas boyutları
    CANVAS_WIDTH: 500,
    CANVAS_HEIGHT: 400,
    
    // Fizik ayarları
    PHYSICS: {
        GRAVITY: 0.001,           // Düşük yerçekimi - suyun kaldırma kuvveti
        FRICTION_AIR: 0.1,        // Yüksek hava sürtünmesi - su direnci
        RESTITUTION: 0.3,         // Düşük sıçrama
        FRICTION: 0.8,           // Yüksek sürtünme
    },
    
    // Su jeti ayarları
    WATER_JET: {
        POWER: 0.008,             // Su jeti gücü
        TURBULENCE: 0.002,        // Turbülans miktarı
        RANGE: 150,               // Etki mesafesi
        BUBBLE_SPAWN_RATE: 0.3,   // Baloncuk oluşturma oranı
    },
    
    // Halka ayarları
    RING: {
        RADIUS: 25,               // Halka yarıçapı
        THICKNESS: 6,             // Halka kalınlığı
        SEGMENTS: 16,             // Halkayı oluşturan daire sayısı
        COLORS: ['#FF4444', '#44FF44', '#FFFF44'], // Kırmızı, Yeşil, Sarı
        SCORE_THRESHOLD: 30,       // Skor için mesafe eşiği
        VELOCITY_THRESHOLD: 0.5,    // Skor için hız eşiği
    },
    
    // Peg ayarları
    PEG: {
        WIDTH: 8,                 // Peg genişliği
        HEIGHT: 60,               // Peg yüksekliği
        COLOR: '#FFD700',         // Altın rengi
        BORDER_COLOR: '#FFA500',   // Kenar rengi
    },
    
    // Oyun ayarları
    GAME: {
        INITIAL_RINGS: 3,         // Başlangıç halka sayısı
        MAX_RINGS: 8,             // Maksimum halka sayısı
        SCORE_PER_RING: 100,      // Her halka için skor
        POWER_DECREASE_PER_LEVEL: 0.1, // Her seviyede güç azalması
        MIN_POWER_MULTIPLIER: 0.5, // Minimum güç çarpanı
    },
    
    // Görsel ayarlar
    VISUAL: {
        WATER_COLOR: 'rgba(70, 130, 180, 0.3)',
        BUBBLE_LIFETIME: 60,      // Baloncuk yaşam süresi (frame)
        BUBBLE_MIN_RADIUS: 2,      // Minimum baloncuk yarıçapı
        BUBBLE_MAX_RADIUS: 6,      // Maksimum baloncuk yarıçapı
        BUBBLE_RISE_SPEED: 2,      // Baloncuk yükselme hızı
    },
    
    // UI ayarları
    UI: {
        SCORE_DISPLAY_FORMAT: '0000',
        LEVEL_DISPLAY_FORMAT: '01',
        POWER_DISPLAY_FORMAT: '100',
        ANIMATION_DURATION: {
            SCORE: 1000,           // Skor animasyon süresi (ms)
            LEVEL_COMPLETE: 2000,   // Seviye tamamlama animasyon süresi (ms)
            GAME_OVER: 3000,       // Oyun bitişi animasyon süresi (ms)
            BUTTON_RIPPLE: 600,     // Buton dalga animasyon süresi (ms)
        },
    },
    
    // Mobil ayarlar
    MOBILE: {
        MIN_BUTTON_SIZE: 44,      // Minimum buton boyutu (px)
        TOUCH_THRESHOLD: 10,       // Dokunma eşiği (px)
    },
    
    // Performans ayarları
    PERFORMANCE: {
        MAX_BUBBLES: 20,          // Maksimum baloncuk sayısı
        UPDATE_RATE: 60,           // Güncelleme hızı (FPS)
        PHYSICS_ITERATIONS: 1,      // Fizik iterasyon sayısı
    }
};