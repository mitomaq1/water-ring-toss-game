import { GAME_CONFIG } from '../config/gameConfig.js';
import { VectorUtils } from './vectors.js';

// Genel yardımcı fonksiyonlar
export const Helpers = {
    // Rastgele sayı oluşturma (min ve max arasında)
    random(min, max) {
        return Math.random() * (max - min) + min;
    },
    
    // Rastgea tamsayı oluşturma
    randomInt(min, max) {
        return Math.floor(this.random(min, max + 1));
    },
    
    // Değeri belirli bir aralıkta sınırlama
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    // Değeri 0-1 arasına normalize etme
    normalize(value, min, max) {
        return (value - min) / (max - min);
    },
    
    // Lineer interpolasyon
    lerp(start, end, t) {
        return start + (end - start) * this.clamp(t, 0, 1);
    },
    
    // Ease-in-out fonksiyonu
    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    },
    
    // Renkleri karıştırma
    blendColors(color1, color2, ratio) {
        const hex2rgb = (hex) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        };
        
        const rgb2hex = (r, g, b) => {
            return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        };
        
        const c1 = hex2rgb(color1);
        const c2 = hex2rgb(color2);
        
        if (!c1 || !c2) return color1;
        
        const r = Math.round(this.lerp(c1.r, c2.r, ratio));
        const g = Math.round(this.lerp(c1.g, c2.g, ratio));
        const b = Math.round(this.lerp(c1.b, c2.b, ratio));
        
        return rgb2hex(r, g, b);
    },
    
    // Daha koyu renk elde etme
    darkenColor(color, amount = 0.3) {
        return this.blendColors(color, '#000000', amount);
    },
    
    // Daha açık renk elde etme
    lightenColor(color, amount = 0.3) {
        return this.blendColors(color, '#FFFFFF', amount);
    },
    
    // Sayıyı belirli bir formatta string'e çevirme
    formatNumber(number, format) {
        const padded = number.toString().padStart(format.length, '0');
        return padded.slice(-format.length);
    },
    
    // Mesafeye bağlı kuvvet hesaplama
    calculateForce(distance, maxForce, range) {
        if (distance >= range) return 0;
        return maxForce * (1 - distance / range);
    },
    
    // Turbülans vektörü oluşturma
    createTurbulence(strength) {
        return VectorUtils.random(strength);
    },
    
    // Dairesel pozisyon hesaplama
    getCircularPosition(centerX, centerY, radius, angle) {
        return {
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius
        };
    },
    
    // Collision detection (basit AABB)
    checkAABBCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },
    
    // Canvas boyutlarını responsive olarak ayarlama
    getResponsiveCanvasSize() {
        const maxWidth = GAME_CONFIG.CANVAS_WIDTH;
        const maxHeight = GAME_CONFIG.CANVAS_HEIGHT;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        const scale = Math.min(
            (windowWidth - 40) / maxWidth,
            (windowHeight - 200) / maxHeight,
            1
        );
        
        return {
            width: maxWidth * scale,
            height: maxHeight * scale,
            scale: scale
        };
    },
    
    // Touch event pozisyonunu canvas koordinatlarına çevirme
    getTouchPosition(touch, canvas) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: touch.clientX - rect.left,
            y: touch.clientY - rect.top
        };
    },
    
    // Mouse event pozisyonunu canvas koordinatlarına çevirme
    getMousePosition(mouseEvent, canvas) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: mouseEvent.clientX - rect.left,
            y: mouseEvent.clientY - rect.top
        };
    },
    
    // Local storage kullanımı
    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Local storage save error:', error);
            return false;
        }
    },
    
    loadFromLocalStorage(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Local storage load error:', error);
            return defaultValue;
        }
    },
    
    // Performans optimizasyonu için debounce
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Performans optimizasyonu için throttle
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // FPS hesaplama
    calculateFPS(deltaTime) {
        return Math.round(1000 / deltaTime);
    },
    
    // Zaman formatlama
    formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    },
    
    // Mobil cihaz kontrolü
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },
    
    // Touch cihaz kontrolü
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    },
    
    // Ekran boyutları
    getScreenSize() {
        return {
            width: window.innerWidth,
            height: window.innerHeight,
            isPortrait: window.innerHeight > window.innerWidth,
            isLandscape: window.innerWidth > window.innerHeight
        };
    },
    
    // Oyun objesi ID'si oluşturma
    generateId(prefix = 'object') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },
    
    // Hata ayıklama için log fonksiyonu
    log(message, type = 'info') {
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
    }
};