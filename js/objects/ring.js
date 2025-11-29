import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class Ring {
    constructor(x, y, color, physicsEngine) {
        this.id = Helpers.generateId('ring');
        this.color = color;
        this.isScored = false;
        this.physicsEngine = physicsEngine;
        this.body = physicsEngine.createRing(x, y, color);
        
        Helpers.log(`Ring created: ${this.id}`, 'debug');
    }
    
    checkScore(pegs) {
        if (this.isScored) return false;
        
        // Fizik motorunun skor kontrol fonksiyonunu kullan
        const isScored = this.physicsEngine.checkRingScore(this.body, pegs.map(peg => peg.body));
        
        if (isScored) {
            this.isScored = true;
            this.onScored();
            Helpers.log(`Ring scored: ${this.id}`, 'info');
        }
        
        return isScored;
    }
    
    isOutOfBounds() {
        return this.physicsEngine.isRingOutOfBounds(this.body);
    }
    
    getPosition() {
        return this.body.position;
    }
    
    getVelocity() {
        return this.body.velocity;
    }
    
    setColor(color) {
        this.color = color;
        // Body'nin render ayarlarını güncelle
        if (this.body.parts) {
            this.body.parts.forEach(part => {
                if (part.render) {
                    part.render.fillStyle = color;
                    part.render.strokeStyle = this.physicsEngine.getDarkerColor(color);
                }
            });
        }
    }
    
    addGlowEffect() {
        // Parlama efekti ekle
        if (this.body.parts) {
            this.body.parts.forEach(part => {
                if (part.render) {
                    part.render.strokeStyle = '#FFFFFF';
                    part.render.lineWidth = 2;
                }
            });
        }
    }
    
    removeGlowEffect() {
        // Parlama efektini kaldır
        if (this.body.parts) {
            this.body.parts.forEach(part => {
                if (part.render) {
                    part.render.strokeStyle = this.physicsEngine.getDarkerColor(this.color);
                    part.render.lineWidth = 1;
                }
            });
        }
    }
    
    applyForce(force) {
        // Halkaya kuvvet uygula
        const { Body } = Matter;
        Body.applyForce(this.body, this.body.position, force);
    }
    
    applyImpulse(impulse) {
        // Halkaya impuls uygula (ani kuvvet)
        const { Body } = Matter;
        Body.applyForce(this.body, this.body.position, impulse);
    }
    
    setPosition(x, y) {
        // Halkanın pozisyonunu ayarla
        const { Body } = Matter;
        Body.setPosition(this.body, { x, y });
    }
    
    setVelocity(x, y) {
        // Halkanın hızını ayarla
        const { Body } = Matter;
        Body.setVelocity(this.body, { x, y });
    }
    
    addToWorld(world) {
        // Halkayı fizik dünyasına ekle
        const { World } = Matter;
        World.add(world, this.body);
    }
    
    removeFromWorld(world) {
        // Halkayı fizik dünyasından kaldır
        const { World } = Matter;
        World.remove(world, this.body);
    }
    
    destroy() {
        // Halkayı tamamen yok et
        if (this.body) {
            const { World } = Matter;
            World.remove(this.physicsEngine.getEngine().world, this.body);
        }
        Helpers.log(`Ring destroyed: ${this.id}`, 'debug');
    }
    
    onScored() {
        // Skorlandığında çağrılan fonksiyon
        this.addGlowEffect();
        
        // Efektin kaldırılması için zamanlayıcı
        setTimeout(() => {
            this.removeGlowEffect();
        }, 1000);
    }
    
    // Halkanın durumunu kontrol et
    getState() {
        return {
            id: this.id,
            color: this.color,
            isScored: this.isScored,
            position: this.getPosition(),
            velocity: this.getVelocity()
        };
    }
    
    // Halkanın bilgilerini string olarak döndür
    toString() {
        return `Ring(${this.id}, ${this.color}, scored: ${this.isScored})`;
    }
}