import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class EffectsSystem {
    constructor() {
        this.particles = [];
        this.animations = [];
        this.screenEffects = [];
        this.isInitialized = false;
        
        this.initializeStyles();
    }
    
    initializeStyles() {
        // CSS animasyonları için stilleri ekle
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            
            @keyframes fadeInOut {
                0% { opacity: 0; transform: scale(0.8); }
                20% { opacity: 1; transform: scale(1); }
                80% { opacity: 1; transform: scale(1); }
                100% { opacity: 0; transform: scale(0.9); }
            }
            
            .achievement-notification {
                display: flex;
                align-items: center;
                gap: 10px;
                font-family: 'Courier New', monospace;
            }
            
            .achievement-icon {
                font-size: 24px;
            }
            
            .achievement-content {
                flex: 1;
            }
            
            .achievement-title {
                font-weight: bold;
                margin-bottom: 5px;
            }
            
            .achievement-description {
                font-size: 12px;
                opacity: 0.9;
            }
        `;
        
        document.head.appendChild(style);
        this.isInitialized = true;
        Helpers.log('EffectsSystem initialized', 'debug');
    }
    
    createBubble(x, y, options = {}) {
        const bubble = {
            id: Helpers.generateId('effect-bubble'),
            x: x,
            y: y,
            radius: options.radius || Helpers.random(2, 6),
            color: options.color || 'rgba(255, 255, 255, 0.6)',
            velocity: {
                x: options.velocityX || Helpers.random(-0.5, 0.5),
                y: options.velocityY || Helpers.random(-2, -1)
            },
            lifetime: options.lifetime || GAME_CONFIG.VISUAL.BUBBLE_LIFETIME,
            wobblePhase: Math.random() * Math.PI * 2,
            wobbleSpeed: options.wobbleSpeed || Helpers.random(0.05, 0.1)
        };
        
        this.particles.push(bubble);
        return bubble;
    }
    
    createSplash(x, y, options = {}) {
        const splash = {
            id: Helpers.generateId('effect-splash'),
            x: x,
            y: y,
            radius: options.radius || 20,
            maxRadius: options.maxRadius || 60,
            color: options.color || 'rgba(135, 206, 235, 0.6)',
            lifetime: options.lifetime || 30,
            type: 'splash'
        };
        
        this.animations.push(splash);
        this.createSplashElement(splash);
        
        return splash;
    }
    
    createSplashElement(splash) {
        const element = document.createElement('div');
        element.className = 'water-splash';
        element.id = splash.id;
        
        const screenFrame = document.querySelector('.screen-frame');
        const canvas = document.getElementById('gameCanvas');
        
        const relativeX = (splash.x / GAME_CONFIG.CANVAS_WIDTH) * 100;
        const relativeY = (splash.y / GAME_CONFIG.CANVAS_HEIGHT) * 100;
        
        element.style.left = `${relativeX}%`;
        element.style.top = `${relativeY}%`;
        element.style.transform = 'translate(-50%, -50%)';
        
        screenFrame.appendChild(element);
        
        // Otomatik kaldırma
        setTimeout(() => {
            element.remove();
        }, 600);
    }
    
    createWaterJet(side, x, y) {
        const jet = {
            id: Helpers.generateId('effect-jet'),
            side: side,
            x: x,
            y: y,
            width: 40,
            height: 80,
            intensity: 0,
            type: 'waterjet'
        };
        
        this.screenEffects.push(jet);
        this.createWaterJetElement(jet);
        
        return jet;
    }
    
    createWaterJetElement(jet) {
        const element = document.createElement('div');
        element.className = 'water-jet-effect';
        element.id = jet.id;
        
        const screenFrame = document.querySelector('.screen-frame');
        
        const relativeX = (jet.x / GAME_CONFIG.CANVAS_WIDTH) * 100;
        const relativeY = (jet.y / GAME_CONFIG.CANVAS_HEIGHT) * 100;
        
        element.style.left = `${relativeX}%`;
        element.style.bottom = `${100 - relativeY}%`;
        element.style.transform = 'translateX(-50%)';
        
        screenFrame.appendChild(element);
        
        return element;
    }
    
    createScorePopup(x, y, score, options = {}) {
        const popup = {
            id: Helpers.generateId('effect-score'),
            x: x,
            y: y,
            score: score,
            color: options.color || '#00FF00',
            size: options.size || 16,
            lifetime: options.lifetime || 60,
            velocity: {
                x: 0,
                y: -1
            },
            type: 'scorepopup'
        };
        
        this.animations.push(popup);
        this.createScorePopupElement(popup);
        
        return popup;
    }
    
    createScorePopupElement(popup) {
        const element = document.createElement('div');
        element.className = 'score-popup';
        element.id = popup.id;
        element.textContent = `+${popup.score}`;
        
        element.style.cssText = `
            position: absolute;
            left: ${popup.x}px;
            top: ${popup.y}px;
            color: ${popup.color};
            font-size: ${popup.size}px;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
            z-index: 100;
            animation: scoreFloat 1s ease-out forwards;
            pointer-events: none;
        `;
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(element);
        
        // Otomatik kaldırma
        setTimeout(() => {
            element.remove();
        }, 1000);
    }
    
    createScreenOverlay(type, message, options = {}) {
        const overlay = {
            id: Helpers.generateId('effect-overlay'),
            type: type,
            message: message,
            duration: options.duration || 2000,
            backgroundColor: options.backgroundColor || this.getOverlayColor(type),
            textColor: options.textColor || '#FFFFFF'
        };
        
        this.screenEffects.push(overlay);
        this.createScreenOverlayElement(overlay);
        
        return overlay;
    }
    
    createScreenOverlayElement(overlay) {
        const element = document.createElement('div');
        element.className = `${overlay.type}-screen`;
        element.id = overlay.id;
        
        element.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: ${overlay.backgroundColor};
            color: ${overlay.textColor};
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            z-index: 50;
            animation: fadeInOut ${overlay.duration}ms ease-in-out;
        `;
        
        if (overlay.type === 'start') {
            element.innerHTML = `
                <h2>Water Ring Toss</h2>
                <p>${overlay.message}</p>
                <p>Press START or SPACE to begin</p>
            `;
        } else if (overlay.type === 'pause') {
            element.innerHTML = `
                <h2>PAUSED</h2>
                <p>${overlay.message}</p>
                <p>Press SPACE or PAUSE to continue</p>
            `;
        }
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(element);
        
        // Otomatik kaldırma
        setTimeout(() => {
            element.remove();
        }, overlay.duration);
    }
    
    getOverlayColor(type) {
        const colors = {
            start: 'rgba(0, 0, 0, 0.8)',
            pause: 'rgba(0, 0, 0, 0.7)',
            gameover: 'rgba(255, 0, 0, 0.8)',
            levelcomplete: 'rgba(0, 255, 0, 0.8)'
        };
        return colors[type] || 'rgba(0, 0, 0, 0.8)';
    }
    
    update(deltaTime) {
        // Parçacıkları güncelle
        this.updateParticles(deltaTime);
        
        // Animasyonları güncelle
        this.updateAnimations(deltaTime);
        
        // Ekran efektlerini güncelle
        this.updateScreenEffects(deltaTime);
        
        // Performans optimizasyonu
        this.cleanup();
    }
    
    updateParticles(deltaTime) {
        this.particles = this.particles.filter(particle => {
            // Pozisyonu güncelle
            particle.x += particle.velocity.x;
            particle.y += particle.velocity.y;
            
            // Dalgalanma
            particle.wobblePhase += particle.wobbleSpeed;
            const wobble = Math.sin(particle.wobblePhase) * 0.5;
            particle.x += wobble;
            
            // Yerçekimi
            particle.velocity.y += 0.05;
            
            // Ömür
            particle.lifetime--;
            
            return particle.lifetime > 0 && particle.y > 0;
        });
    }
    
    updateAnimations(deltaTime) {
        this.animations = this.animations.filter(animation => {
            animation.lifetime--;
            
            if (animation.type === 'splash') {
                // Splash animasyonu
                animation.radius += (animation.maxRadius - 20) / 30;
                return animation.lifetime > 0;
            } else if (animation.type === 'scorepopup') {
                // Skor popup animasyonu
                animation.y += animation.velocity.y;
                return animation.lifetime > 0;
            }
            
            return animation.lifetime > 0;
        });
    }
    
    updateScreenEffects(deltaTime) {
        this.screenEffects = this.screenEffects.filter(effect => {
            if (effect.type === 'waterjet') {
                // Su jeti animasyonu
                effect.intensity = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
                
                const element = document.getElementById(effect.id);
                if (element) {
                    const wobble = Math.sin(Date.now() * 0.01) * 2;
                    element.style.transform = `translateX(calc(-50% + ${wobble}px))`;
                    element.style.opacity = effect.intensity;
                }
            }
            
            return true; // Ekran efektleri manuel olarak kaldırılır
        });
    }
    
    cleanup() {
        // Parçıl sayısını sınırla
        if (this.particles.length > GAME_CONFIG.PERFORMANCE.MAX_BUBBLES) {
            this.particles = this.particles.slice(-GAME_CONFIG.PERFORMANCE.MAX_BUBBLES);
        }
        
        // Biten animasyonları temizle
        this.animations = this.animations.filter(anim => anim.lifetime > 0);
        
        // Kullanılmayan ekran efektlerini temizle
        this.screenEffects = this.screenEffects.filter(effect => {
            const element = document.getElementById(effect.id);
            return element && element.parentNode;
        });
    }
    
    render(ctx) {
        // Parçacıkları render et
        ctx.save();
        
        this.particles.forEach(particle => {
            const opacity = particle.lifetime / GAME_CONFIG.VISUAL.BUBBLE_LIFETIME;
            
            ctx.globalAlpha = opacity;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Kenar
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 1;
            ctx.stroke();
        });
        
        ctx.restore();
    }
    
    // Efektleri temizle
    clear() {
        this.particles = [];
        this.animations = [];
        this.screenEffects.forEach(effect => {
            const element = document.getElementById(effect.id);
            if (element) {
                element.remove();
            }
        });
        this.screenEffects = [];
        
        Helpers.log('Effects cleared', 'debug');
    }
    
    // Belirli bir efekti kaldır
    removeEffect(effectId) {
        this.particles = this.particles.filter(p => p.id !== effectId);
        this.animations = this.animations.filter(a => a.id !== effectId);
        this.screenEffects = this.screenEffects.filter(e => e.id !== effectId);
        
        const element = document.getElementById(effectId);
        if (element) {
            element.remove();
        }
    }
    
    // Efekt sistemini yok et
    destroy() {
        this.clear();
        this.isInitialized = false;
        
        Helpers.log('EffectsSystem destroyed', 'debug');
    }
    
    // Efekt durumunu string olarak döndür
    toString() {
        return `EffectsSystem(particles: ${this.particles.length}, animations: ${this.animations.length})`;
    }
}