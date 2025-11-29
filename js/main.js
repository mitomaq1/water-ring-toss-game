// Water Ring Toss - Ana oyun dosyası
import { GameEngine } from './engine/gameEngine.js';

// Oyunu başlat
document.addEventListener('DOMContentLoaded', () => {
    // Tarayıcı uyumluluğunu kontrol et
    if (!checkBrowserCompatibility()) {
        showCompatibilityError();
        return;
    }
    
    try {
        // Oyun motorunu oluştur
        const game = new GameEngine();
        
        // Oyunu global olarak erişilebilir yap (hata ayıklama için)
        window.game = game;
        
        // Başlangıç mesajlarını göster
        showWelcomeMessages();
        
        // Hata ayıklama için global log fonksiyonu
        window.debugLog = (message, type = 'info') => {
            const timestamp = new Date().toISOString();
            const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}`;
            
            switch (type) {
                case 'error':
                    console.error(logMessage);
                    break;
                case 'warn':
                    console.warn(logMessage);
                    break;
                case 'debug':
                    console.debug(logMessage);
                    break;
                default:
                    console.log(logMessage);
            }
        };
        
        // Performans izleme
        setupPerformanceMonitoring();
        
        console.log('Water Ring Toss oyunu başarıyla başlatıldı!');
        console.log('Kontroller:');
        console.log('- Sol/Sağ ok tuşları veya butonlar: Su jetleri');
        console.log('- Boşluk tuşu: Duraklat/Devam ettir');
        console.log('- R tuşu: Oyunu sıfırla');
        console.log('- Dokunma: Mobil cihazlarda ekranın sol/sağı');
        
    } catch (error) {
        console.error('Oyun başlatılırken hata oluştu:', error);
        showErrorMessage('Oyun başlatılamadı. Lütfen sayfayı yenileyin.');
    }
});

// Tarayıcı uyumluluğunu kontrol et
function checkBrowserCompatibility() {
    const requiredFeatures = [
        'requestAnimationFrame',
        'addEventListener',
        'querySelector',
        'getContext'
    ];
    
    for (const feature of requiredFeatures) {
        if (!(feature in window)) {
            console.error(`Tarayıcınız ${feature} özelliğini desteklemiyor.`);
            return false;
        }
    }
    
    // Canvas desteğini kontrol et
    const canvas = document.createElement('canvas');
    if (!canvas.getContext || !canvas.getContext('2d')) {
        console.error('Tarayıcınız Canvas 2D desteklemiyor.');
        return false;
    }
    
    // ES6 modül desteğini kontrol et
    if (typeof window.import !== 'function') {
        console.error('Tarayıcınız ES6 modüllerini desteklemiyor.');
        return false;
    }
    
    return true;
}

// Uyumluluk hatası göster
function showCompatibilityError() {
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
        <div style="
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: Arial, sans-serif;
            z-index: 10000;
        ">
            <h1 style="color: #ff6b6b; margin-bottom: 20px;">Tarayıcı Uyumluluk Hatası</h1>
            <p style="text-align: center; max-width: 500px; line-height: 1.6;">
                Bu oyun modern tarayıcı özellikleri gerektirir.<br>
                Lütfen güncel bir tarayıcı kullanın:<br><br>
                • Chrome 60+<br>
                • Firefox 55+<br>
                • Safari 12+<br>
                • Edge 79+
            </p>
            <button onclick="location.reload()" style="
                padding: 10px 20px;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                margin-top: 20px;
            ">Sayfayı Yenile</button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
}

// Genel hata mesajı göster
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #dc3545;
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        font-family: Arial, sans-serif;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    // 5 saniye sonra kaldır
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Hoş geldin mesajları
function showWelcomeMessages() {
    console.log('%c🎮 Water Ring Toss 🎮', 'font-size: 20px; font-weight: bold; color: #007bff;');
    console.log('%cKlasik retro oyunun modern tarayıcı versiyonu!', 'font-style: italic; color: #6c757d;');
    console.log('%cOyunu başlatmak için START butonuna basın veya boşluk tuşuna basın.', 'color: #28a745;');
}

// Performans izleme
function setupPerformanceMonitoring() {
    let frameCount = 0;
    let lastTime = performance.now();
    
    function measurePerformance() {
        frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - lastTime >= 1000) {
            const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
            
            // FPS düşükse uyar
            if (fps < 30) {
                console.warn(`Düşük performans tespit edildi: ${fps} FPS`);
                
                // Performans ipuçları
                if (fps < 20) {
                    showPerformanceWarning('Çok düşük performans! Grafik ayarlarını düşürmeyi düşünün.');
                } else {
                    showPerformanceWarning(`Düşük performans: ${fps} FPS`);
                }
            }
            
            frameCount = 0;
            lastTime = currentTime;
        }
        
        requestAnimationFrame(measurePerformance);
    }
    
    requestAnimationFrame(measurePerformance);
}

// Performans uyarısı göster
function showPerformanceWarning(message) {
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #ffc107;
        color: #212529;
        padding: 10px 20px;
        border-radius: 5px;
        font-family: Arial, sans-serif;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        font-size: 14px;
    `;
    warningDiv.textContent = message;
    
    document.body.appendChild(warningDiv);
    
    // 3 saniye sonra kaldır
    setTimeout(() => {
        if (warningDiv.parentNode) {
            warningDiv.parentNode.removeChild(warningDiv);
        }
    }, 3000);
}

// Hata ayıklama için yardımcı fonksiyonlar
window.debug = {
    game: () => {
        if (window.game) {
            console.log('Oyun durumu:', window.game.gameState?.getState());
            console.log('Fizik motoru:', window.game.physicsEngine);
            console.log('Renderer:', window.game.renderer);
        }
    },
    
    physics: () => {
        if (window.game && window.game.physicsEngine) {
            console.log('Fizik dünyası:', window.game.physicsEngine.getEngine().world);
            console.log('Cisim sayısı:', window.game.physicsEngine.getEngine().world.bodies.length);
        }
    },
    
    render: () => {
        if (window.game && window.game.renderer) {
            console.log('Canvas:', window.game.canvas);
            console.log('Context:', window.game.renderer.ctx);
        }
    },
    
    score: () => {
        if (window.game && window.game.scoreSystem) {
            console.log('Skor durumu:', window.game.scoreSystem.getScoreStats());
        }
    },
    
    effects: () => {
        if (window.game && window.game.effectsSystem) {
            console.log('Efektler:', window.game.effectsSystem.toString());
        }
    }
};

// Geliştirici kısayolları
window.shortcuts = {
    reset: () => {
        if (window.game) {
            window.game.reset();
        }
    },
    
    pause: () => {
        if (window.game) {
            window.game.togglePause();
        }
    },
    
    start: () => {
        if (window.game) {
            window.game.start();
        }
    },
    
    screenshot: () => {
        if (window.game && window.game.renderer) {
            const screenshot = window.game.renderer.captureScreenshot();
            const link = document.createElement('a');
            link.download = `water-ring-toss-${Date.now()}.png`;
            link.href = screenshot;
            link.click();
        }
    }
};

// Konsola yardım mesajı
console.log('%c🎯 Geliştirici kısayolları:', 'font-weight: bold; color: #17a2b8;');
console.log('%c• debug.game() - Oyun durumunu göster', 'color: #6c757d;');
console.log('%c• debug.physics() - Fizik motorunu göster', 'color: #6c757d;');
console.log('%c• debug.render() - Renderer durumunu göster', 'color: #6c757d;');
console.log('%c• debug.score() - Skor durumunu göster', 'color: #6c757d;');
console.log('%c• debug.effects() - Efektleri göster', 'color: #6c757d;');
console.log('%c• shortcuts.reset() - Oyunu sıfırla', 'color: #6c757d;');
console.log('%c• shortcuts.pause() - Oyunu duraklat', 'color: #6c757d;');
console.log('%c• shortcuts.start() - Oyunu başlat', 'color: #6c757d;');
console.log('%c• shortcuts.screenshot() - Ekran görüntüsü al', 'color: #6c757d;');