import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class Peg {
    constructor(x, y, physicsEngine) {
        this.id = Helpers.generateId('peg');
        this.x = x;
        this.y = y;
        this.physicsEngine = physicsEngine;
        this.body = physicsEngine.createPeg(x, y);
        this.hasRing = false;
        
        Helpers.log(`Peg created: ${this.id}`, 'debug');
    }
    
    getPosition() {
        return this.body.position;
    }
    
    getBounds() {
        // Peg'in sınırlarını al
        return {
            min: { x: this.x - GAME_CONFIG.PEG.WIDTH / 2, y: this.y - GAME_CONFIG.PEG.HEIGHT / 2 },
            max: { x: this.x + GAME_CONFIG.PEG.WIDTH / 2, y: this.y + GAME_CONFIG.PEG.HEIGHT / 2 }
        };
    }
    
    setColor(color) {
        // Peg'in rengini değiştir
        if (this.body.render) {
            this.body.render.fillStyle = color;
        }
    }
    
    setBorderColor(color) {
        // Peg'in kenar rengini değiştir
        if (this.body.render) {
            this.body.render.strokeStyle = color;
        }
    }
    
    addHighlight() {
        // Peg'i vurgula (halka yaklaştığında)
        this.setColor('#FFFF00');
        this.setBorderColor('#FFA500');
        this.hasRing = true;
    }
    
    removeHighlight() {
        // Vurgulamayı kaldır
        this.setColor(GAME_CONFIG.PEG.COLOR);
        this.setBorderColor(GAME_CONFIG.PEG.BORDER_COLOR);
        this.hasRing = false;
    }
    
    checkRingProximity(ring) {
        // Halkanın peg'e olan mesafesini kontrol et
        const ringPos = ring.getPosition();
        const distance = Math.sqrt(
            Math.pow(ringPos.x - this.x, 2) + 
            Math.pow(ringPos.y - this.y, 2)
        );
        
        // Halka yakınsa vurgula
        if (distance < GAME_CONFIG.RING.SCORE_THRESHOLD * 1.5 && !this.hasRing) {
            this.addHighlight();
        } else if (distance >= GAME_CONFIG.RING.SCORE_THRESHOLD * 1.5 && this.hasRing) {
            this.removeHighlight();
        }
        
        return distance < GAME_CONFIG.RING.SCORE_THRESHOLD;
    }
    
    setPosition(x, y) {
        // Peg'in pozisyonunu güncelle
        this.x = x;
        this.y = y;
        const { Body } = Matter;
        Body.setPosition(this.body, { x, y });
    }
    
    addToWorld(world) {
        // Peg'i fizik dünyasına ekle
        const { World } = Matter;
        World.add(world, this.body);
    }
    
    removeFromWorld(world) {
        // Peg'i fizik dünyasından kaldır
        const { World } = Matter;
        World.remove(world, this.body);
    }
    
    destroy() {
        // Peg'i tamamen yok et
        if (this.body) {
            const { World } = Matter;
            World.remove(this.physicsEngine.getEngine().world, this.body);
        }
        Helpers.log(`Peg destroyed: ${this.id}`, 'debug');
    }
    
    // Peg'in durumunu kontrol et
    getState() {
        return {
            id: this.id,
            position: this.getPosition(),
            hasRing: this.hasRing,
            bounds: this.getBounds()
        };
    }
    
    // Peg'in bilgilerini string olarak döndür
    toString() {
        return `Peg(${this.id}, hasRing: ${this.hasRing})`;
    }
    
    // Peg'i çiz (manuel render için)
    render(ctx) {
        const pos = this.body.position;
        const { WIDTH, HEIGHT, COLOR, BORDER_COLOR } = GAME_CONFIG.PEG;
        
        ctx.save();
        
        // Peg gövdesi
        ctx.fillStyle = this.hasRing ? '#FFFF00' : COLOR;
        ctx.strokeStyle = this.hasRing ? '#FFA500' : BORDER_COLOR;
        ctx.lineWidth = 2;
        
        // Dikdörtgen peg
        ctx.fillRect(pos.x - WIDTH/2, pos.y - HEIGHT/2, WIDTH, HEIGHT);
        ctx.strokeRect(pos.x - WIDTH/2, pos.y - HEIGHT/2, WIDTH, HEIGHT);
        
        // Üçgen uç (peg'in üstü)
        ctx.beginPath();
        ctx.moveTo(pos.x - WIDTH/2, pos.y - HEIGHT/2);
        ctx.lineTo(pos.x + WIDTH/2, pos.y - HEIGHT/2);
        ctx.lineTo(pos.x, pos.y - HEIGHT/2 - 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        ctx.restore();
    }
}