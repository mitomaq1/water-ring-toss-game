import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';
import { VectorUtils } from '../utils/vectors.js';

export class WaterJet {
    constructor(side, x, y, physicsEngine) {
        this.id = Helpers.generateId('waterjet');
        this.side = side; // 'left' or 'right'
        this.x = x;
        this.y = y;
        this.isActive = false;
        this.power = GAME_CONFIG.WATER_JET.POWER;
        this.physicsEngine = physicsEngine;
        this.bubbleSpawnTimer = 0;
        this.particles = [];
        
        Helpers.log(`WaterJet created: ${this.id} (${side})`, 'debug');
    }
    
    activate() {
        if (!this.isActive) {
            this.isActive = true;
            this.bubbleSpawnTimer = 0;
            this.createJetEffect();
            Helpers.log(`WaterJet activated: ${this.id}`, 'debug');
        }
    }
    
    deactivate() {
        if (this.isActive) {
            this.isActive = false;
            this.removeJetEffect();
            this.clearParticles();
            Helpers.log(`WaterJet deactivated: ${this.id}`, 'debug');
        }
    }
    
    applyForce(ring, powerMultiplier = 1.0) {
        if (this.isActive) {
            this.physicsEngine.applyWaterJetForce(
                ring.body, 
                this.x, 
                this.y, 
                powerMultiplier
            );
        }
    }
    
    update(deltaTime) {
        if (!this.isActive) return;
        
        // Baloncuk oluşturma zamanlayıcısını güncelle
        this.bubbleSpawnTimer += deltaTime;
        
        // Parçacıkları güncelle
        this.updateParticles(deltaTime);
        
        // Baloncuk oluştur
        if (this.bubbleSpawnTimer > 100) { // Her 100ms'de bir
            this.createBubble();
            this.bubbleSpawnTimer = 0;
        }
        
        // Su jeti efektini güncelle
        this.updateJetEffect();
    }
    
    createBubble() {
        // Rastgele pozisyonda baloncuk oluştur
        const offsetX = Helpers.random(-15, 15);
        const offsetY = Helpers.random(-5, 5);
        const bubbleX = this.x + offsetX;
        const bubbleY = this.y + offsetY;
        
        return {
            x: bubbleX,
            y: bubbleY,
            vx: Helpers.random(-0.5, 0.5),
            vy: Helpers.random(-2, -1),
            size: Helpers.random(GAME_CONFIG.VISUAL.BUBBLE_MIN_RADIUS, GAME_CONFIG.VISUAL.BUBBLE_MAX_RADIUS),
            lifetime: GAME_CONFIG.VISUAL.BUBBLE_LIFETIME
        };
    }
    
    createJetEffect() {
        // Su jeti görsel efektini oluştur
        const buttonId = this.side === 'left' ? 'leftButton' : 'rightButton';
        const button = document.getElementById(buttonId);
        
        if (button) {
            button.classList.add('button-active');
            
            // Su jeti efekti elementi oluştur
            const jetEffect = document.createElement('div');
            jetEffect.className = 'water-jet-effect';
            jetEffect.id = `jet-effect-${this.id}`;
            
            // Konumu ayarla
            const screenFrame = document.querySelector('.screen-frame');
            const canvas = document.getElementById('gameCanvas');
            const canvasRect = canvas.getBoundingClientRect();
            const screenRect = screenFrame.getBoundingClientRect();
            
            const relativeX = (this.x / GAME_CONFIG.CANVAS_WIDTH) * 100;
            const relativeY = (this.y / GAME_CONFIG.CANVAS_HEIGHT) * 100;
            
            jetEffect.style.left = `${relativeX}%`;
            jetEffect.style.bottom = `${100 - relativeY}%`;
            jetEffect.style.transform = 'translateX(-50%)';
            
            screenFrame.appendChild(jetEffect);
        }
    }
    
    removeJetEffect() {
        // Su jeti efektini kaldır
        const buttonId = this.side === 'left' ? 'leftButton' : 'rightButton';
        const button = document.getElementById(buttonId);
        
        if (button) {
            button.classList.remove('button-active');
        }
        
        const jetEffect = document.getElementById(`jet-effect-${this.id}`);
        if (jetEffect) {
            jetEffect.remove();
        }
    }
    
    updateJetEffect() {
        // Su jeti efektini güncelle (animasyon için)
        const jetEffect = document.getElementById(`jet-effect-${this.id}`);
        if (jetEffect) {
            // Rastgele hafif hareket ekle
            const wobble = Math.sin(Date.now() * 0.01) * 2;
            jetEffect.style.transform = `translateX(calc(-50% + ${wobble}px))`;
        }
    }
    
    createParticle() {
        // Su partikülü oluştur
        return {
            x: this.x + Helpers.random(-10, 10),
            y: this.y,
            vx: Helpers.random(-1, 1),
            vy: Helpers.random(-3, -1),
            size: Helpers.random(1, 3),
            lifetime: 30,
            color: `rgba(135, 206, 235, ${Helpers.random(0.3, 0.7)})`
        };
    }
    
    updateParticles(deltaTime) {
        // Partikülleri güncelle
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.1; // Yerçekimi
            particle.lifetime--;
            
            return particle.lifetime > 0 && particle.y > 0;
        });
        
        // Yeni partiküller ekle
        if (Math.random() < 0.3) {
            this.particles.push(this.createParticle());
        }
        
        // Partikül sayısını sınırla
        if (this.particles.length > GAME_CONFIG.PERFORMANCE.MAX_BUBBLES) {
            this.particles = this.particles.slice(-GAME_CONFIG.PERFORMANCE.MAX_BUBBLES);
        }
    }
    
    clearParticles() {
        // Tüm partikülleri temizle
        this.particles = [];
    }
    
    getPosition() {
        return { x: this.x, y: this.y };
    }
    
    getRange() {
        return GAME_CONFIG.WATER_JET.RANGE;
    }
    
    getPower() {
        return this.power;
    }
    
    setPower(power) {
        this.power = Helpers.clamp(power, 0, GAME_CONFIG.WATER_JET.POWER * 2);
    }
    
    setPosition(x, y) {
        this.x = x;
        this.y = y;
        this.updateJetEffect();
    }
    
    // Su jetinin durumunu kontrol et
    getState() {
        return {
            id: this.id,
            side: this.side,
            position: this.getPosition(),
            isActive: this.isActive,
            power: this.getPower(),
            particleCount: this.particles.length
        };
    }
    
    // Su jetinin bilgilerini string olarak döndür
    toString() {
        return `WaterJet(${this.id}, ${this.side}, active: ${this.isActive})`;
    }
    
    // Partikülleri render et (manuel render için)
    renderParticles(ctx) {
        ctx.save();
        
        this.particles.forEach(particle => {
            ctx.globalAlpha = particle.lifetime / 30;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.restore();
    }
}