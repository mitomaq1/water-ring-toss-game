import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class Bubble {
    constructor(x, y, physicsEngine) {
        this.id = Helpers.generateId('bubble');
        this.lifetime = GAME_CONFIG.VISUAL.BUBBLE_LIFETIME;
        this.physicsEngine = physicsEngine;
        this.body = physicsEngine.createBubble(x, y);
        this.initialY = y;
        this.wobblePhase = Math.random() * Math.PI * 2;
        this.wobbleSpeed = Helpers.random(0.05, 0.1);
        
        Helpers.log(`Bubble created: ${this.id}`, 'debug');
    }
    
    update(deltaTime) {
        this.lifetime--;
        
        // Baloncukları yukarı doğru hareket ettir
        const { Body } = Matter;
        const currentPos = this.body.position;
        
        // Yükselme hareketi + hafif dalgalanma
        const wobble = Math.sin(this.wobblePhase) * 0.5;
        const newY = currentPos.y - GAME_CONFIG.VISUAL.BUBBLE_RISE_SPEED;
        const newX = currentPos.x + wobble;
        
        Body.setPosition(this.body, { x: newX, y: newY });
        
        // Dalgalanma fazını güncelle
        this.wobblePhase += this.wobbleSpeed;
        
        // Boyutu zamanla küçült
        const lifeRatio = this.lifetime / GAME_CONFIG.VISUAL.BUBBLE_LIFETIME;
        if (lifeRatio < 0.3) {
            const scale = lifeRatio / 0.3;
            Body.scale(this.body, scale, scale);
        }
        
        return this.lifetime > 0 && currentPos.y > 0;
    }
    
    getPosition() {
        return this.body.position;
    }
    
    getRadius() {
        return this.body.circleRadius;
    }
    
    getVelocity() {
        return this.body.velocity;
    }
    
    setOpacity(opacity) {
        // Balonğun opaklığını ayarla
        if (this.body.render) {
            const currentColor = this.body.render.fillStyle;
            const match = currentColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
            
            if (match) {
                const [, r, g, b] = match;
                this.body.render.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
                this.body.render.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.8})`;
            }
        }
    }
    
    applyForce(force) {
        // Baloncuga kuvvet uygula
        const { Body } = Matter;
        Body.applyForce(this.body, this.body.position, force);
    }
    
    applyWobble(strength = 1.0) {
        // Baloncuga dalgalanma efekti uygula
        const wobbleForce = {
            x: Math.sin(this.wobblePhase) * strength * 0.001,
            y: Math.cos(this.wobblePhase) * strength * 0.0005
        };
        
        this.applyForce(wobbleForce);
    }
    
    pop() {
        // Baloncugu patlat
        this.lifetime = 0;
        this.createPopEffect();
        Helpers.log(`Bubble popped: ${this.id}`, 'debug');
    }
    
    createPopEffect() {
        // Patlama efekti oluştur
        const pos = this.getPosition();
        const screenFrame = document.querySelector('.screen-frame');
        
        const splash = document.createElement('div');
        splash.className = 'water-splash';
        splash.style.left = `${(pos.x / GAME_CONFIG.CANVAS_WIDTH) * 100}%`;
        splash.style.top = `${(pos.y / GAME_CONFIG.CANVAS_HEIGHT) * 100}%`;
        splash.style.transform = 'translate(-50%, -50%)';
        
        screenFrame.appendChild(splash);
        
        // Efekti bir süre sonra kaldır
        setTimeout(() => {
            splash.remove();
        }, 600);
    }
    
    mergeWith(otherBubble) {
        // Başka bir baloncukla birleş
        const otherPos = otherBubble.getPosition();
        const myPos = this.getPosition();
        
        // Ortalama pozisyon
        const newX = (myPos.x + otherPos.x) / 2;
        const newY = (myPos.y + otherPos.y) / 2;
        
        // Yeni yarıçap
        const newRadius = Math.sqrt(
            Math.pow(this.getRadius(), 2) + Math.pow(otherBubble.getRadius(), 2)
        );
        
        // Pozisyonu güncelle
        const { Body } = Matter;
        Body.setPosition(this.body, { x: newX, y: newY });
        
        // Boyutu ayarla (Matter.js'te doğrudan circleRadius değiştirilemez)
        // Bu yüzden yeni bir body oluşturmak gerekir
        const newBody = this.physicsEngine.createBubble(newX, newY);
        newBody.circleRadius = newRadius;
        
        // Eski body'i kaldır, yenisini ekle
        const { World } = Matter;
        World.remove(this.physicsEngine.getEngine().world, this.body);
        World.add(this.physicsEngine.getEngine().world, newBody);
        this.body = newBody;
        
        // Diğer baloncugu yok et
        otherBubble.destroy();
        
        Helpers.log(`Bubbles merged: ${this.id}`, 'debug');
    }
    
    addToWorld(world) {
        // Baloncugu fizik dünyasına ekle
        const { World } = Matter;
        World.add(world, this.body);
    }
    
    removeFromWorld(world) {
        // Baloncugu fizik dünyasından kaldır
        const { World } = Matter;
        World.remove(world, this.body);
    }
    
    destroy() {
        // Baloncugu tamamen yok et
        if (this.body) {
            const { World } = Matter;
            World.remove(this.physicsEngine.getEngine().world, this.body);
        }
        Helpers.log(`Bubble destroyed: ${this.id}`, 'debug');
    }
    
    // Baloncugun durumunu kontrol et
    getState() {
        return {
            id: this.id,
            position: this.getPosition(),
            radius: this.getRadius(),
            lifetime: this.lifetime,
            wobblePhase: this.wobblePhase
        };
    }
    
    // Baloncugun bilgilerini string olarak döndür
    toString() {
        return `Bubble(${this.id}, lifetime: ${this.lifetime})`;
    }
    
    // Baloncugu çiz (manuel render için)
    render(ctx) {
        const pos = this.body.position;
        const radius = this.body.circleRadius;
        
        ctx.save();
        
        // Opaklığı ayarla
        const lifeRatio = this.lifetime / GAME_CONFIG.VISUAL.BUBBLE_LIFETIME;
        ctx.globalAlpha = Math.min(lifeRatio, 0.8);
        
        // Ana baloncuk
        const gradient = ctx.createRadialGradient(
            pos.x - radius * 0.3, pos.y - radius * 0.3, 0,
            pos.x, pos.y, radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.5, 'rgba(135, 206, 235, 0.4)');
        gradient.addColorStop(1, 'rgba(70, 130, 180, 0.2)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Kenar çizgisi
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Parlama noktası
        ctx.beginPath();
        ctx.arc(pos.x - radius * 0.3, pos.y - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fill();
        
        ctx.restore();
    }
}