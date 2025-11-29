import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class Renderer {
    constructor(canvas, physicsEngine) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.physicsEngine = physicsEngine;
        this.lastFrameTime = 0;
        this.fps = 0;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        this.setupCanvas();
        this.initializeRenderSettings();
        
        Helpers.log('Renderer initialized', 'debug');
    }
    
    setupCanvas() {
        // Canvas boyutlarını ayarla
        this.canvas.width = GAME_CONFIG.CANVAS_WIDTH;
        this.canvas.height = GAME_CONFIG.CANVAS_HEIGHT;
        
        // Responsive ayarlar
        this.updateCanvasSize();
        
        // Pencere boyutu değişimini dinle
        window.addEventListener('resize', () => {
            this.updateCanvasSize();
        });
    }
    
    updateCanvasSize() {
        const responsiveSize = Helpers.getResponsiveCanvasSize();
        
        // Canvas stilini güncelle
        this.canvas.style.width = `${responsiveSize.width}px`;
        this.canvas.style.height = `${responsiveSize.height}px`;
        
        Helpers.log(`Canvas resized to ${responsiveSize.width}x${responsiveSize.height}`, 'debug');
    }
    
    initializeRenderSettings() {
        // Varsayılan render ayarları
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
        
        // Anti-aliasing
        this.ctx.antialias = true;
        
        Helpers.log('Render settings initialized', 'debug');
    }
    
    clear() {
        // Canvas'ı temizle
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Arka planı çiz
        this.drawBackground();
    }
    
    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#4682B4');
        gradient.addColorStop(1, '#1E90FF');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Su dalga efekti
        this.drawWaterEffect();
    }
    
    drawWaterEffect() {
        const time = Date.now() * 0.001;
        const waveHeight = 5;
        const waveFrequency = 0.02;
        
        this.ctx.save();
        this.ctx.globalAlpha = 0.1;
        
        for (let y = 0; y < this.canvas.height; y += 20) {
            const waveOffset = Math.sin(time + y * waveFrequency) * waveHeight;
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, y + waveOffset);
            
            for (let x = 0; x <= this.canvas.width; x += 10) {
                const localWaveOffset = Math.sin(time + x * 0.01 + y * waveFrequency) * waveHeight;
                this.ctx.lineTo(x, y + localWaveOffset);
            }
            
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    render(gameState, effectsSystem) {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        
        // FPS hesapla
        this.updateFPS(currentTime);
        
        // Canvas'ı temizle
        this.clear();
        
        // Oyun nesnelerini render et
        this.renderGameObjects(gameState);
        
        // Efektleri render et
        if (effectsSystem) {
            effectsSystem.render(this.ctx);
        }
        
        // Debug bilgilerini göster
        this.renderDebugInfo(gameState);
        
        this.lastFrameTime = currentTime;
        this.frameCount++;
    }
    
    renderGameObjects(gameState) {
        // Matter.js render'ı devre dışı bırakıp kendi render'imizi kullanacağız
        
        // Peg'leri render et
        gameState.pegs.forEach(peg => {
            this.renderPeg(peg);
        });
        
        // Halkaları render et
        gameState.rings.forEach(ring => {
            this.renderRing(ring);
        });
        
        // Baloncukları render et
        gameState.bubbles.forEach(bubble => {
            this.renderBubble(bubble);
        });
        
        // Su jetlerini render et
        gameState.waterJets.forEach(jet => {
            if (jet.isActive) {
                this.renderWaterJet(jet);
            }
        });
    }
    
    renderPeg(peg) {
        const pos = peg.getPosition();
        const { WIDTH, HEIGHT, COLOR, BORDER_COLOR } = GAME_CONFIG.PEG;
        
        this.ctx.save();
        
        // Peg gövdesi
        this.ctx.fillStyle = peg.hasRing ? '#FFFF00' : COLOR;
        this.ctx.strokeStyle = peg.hasRing ? '#FFA500' : BORDER_COLOR;
        this.ctx.lineWidth = 2;
        
        // Dikdörtgen peg
        this.ctx.fillRect(pos.x - WIDTH/2, pos.y - HEIGHT/2, WIDTH, HEIGHT);
        this.ctx.strokeRect(pos.x - WIDTH/2, pos.y - HEIGHT/2, WIDTH, HEIGHT);
        
        // Üçgen uç (peg'in üstü)
        this.ctx.beginPath();
        this.ctx.moveTo(pos.x - WIDTH/2, pos.y - HEIGHT/2);
        this.ctx.lineTo(pos.x + WIDTH/2, pos.y - HEIGHT/2);
        this.ctx.lineTo(pos.x, pos.y - HEIGHT/2 - 10);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
        
        // Parlama efekti
        if (peg.hasRing) {
            this.ctx.shadowColor = '#FFFF00';
            this.ctx.shadowBlur = 10;
            this.ctx.strokeStyle = '#FFFF00';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(pos.x - WIDTH/2 - 2, pos.y - HEIGHT/2 - 2, WIDTH + 4, HEIGHT + 4);
        }
        
        this.ctx.restore();
    }
    
    renderRing(ring) {
        const pos = ring.getPosition();
        const { RADIUS, THICKNESS } = GAME_CONFIG.RING;
        
        this.ctx.save();
        
        // Parlama efekti
        if (ring.isScored) {
            this.ctx.shadowColor = '#00FF00';
            this.ctx.shadowBlur = 15;
        }
        
        // Halka segmentlerini render et
        if (ring.body && ring.body.parts) {
            ring.body.parts.forEach(part => {
                if (part.label === 'ring-segment') {
                    this.ctx.fillStyle = part.render.fillStyle;
                    this.ctx.strokeStyle = part.render.strokeStyle;
                    this.ctx.lineWidth = part.render.lineWidth;
                    
                    this.ctx.beginPath();
                    this.ctx.arc(part.position.x, part.position.y, THICKNESS/2, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.stroke();
                }
            });
        } else {
            // Fallback: basit halka çiz
            this.ctx.strokeStyle = ring.color;
            this.ctx.lineWidth = THICKNESS;
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, RADIUS, 0, Math.PI * 2);
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    renderBubble(bubble) {
        const pos = bubble.getPosition();
        const radius = bubble.getRadius();
        
        this.ctx.save();
        
        // Opaklığı ayarla
        const lifeRatio = bubble.lifetime / GAME_CONFIG.VISUAL.BUBBLE_LIFETIME;
        this.ctx.globalAlpha = Math.min(lifeRatio, 0.8);
        
        // Ana baloncuk
        const gradient = this.ctx.createRadialGradient(
            pos.x - radius * 0.3, pos.y - radius * 0.3, 0,
            pos.x, pos.y, radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.5, 'rgba(135, 206, 235, 0.4)');
        gradient.addColorStop(1, 'rgba(70, 130, 180, 0.2)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Kenar çizgisi
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        
        // Parlama noktası
        this.ctx.beginPath();
        this.ctx.arc(pos.x - radius * 0.3, pos.y - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    renderWaterJet(jet) {
        const pos = jet.getPosition();
        
        this.ctx.save();
        
        // Su jeti konisi
        const gradient = this.ctx.createLinearGradient(
            pos.x, pos.y,
            pos.x, pos.y - 80
        );
        gradient.addColorStop(0, 'rgba(0, 191, 255, 0.6)');
        gradient.addColorStop(0.5, 'rgba(0, 191, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 191, 255, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.moveTo(pos.x - 20, pos.y);
        this.ctx.lineTo(pos.x + 20, pos.y);
        this.ctx.lineTo(pos.x + 15, pos.y - 80);
        this.ctx.lineTo(pos.x - 15, pos.y - 80);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Kabarcıklar
        jet.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.lifetime / 30;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        this.ctx.restore();
    }
    
    renderDebugInfo(gameState) {
        if (!GAME_CONFIG.DEBUG) return;
        
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 200, 100);
        
        this.ctx.fillStyle = '#00FF00';
        this.ctx.font = '12px Courier New';
        this.ctx.fillText(`FPS: ${this.fps}`, 20, 30);
        this.ctx.fillText(`Rings: ${gameState.rings.length}`, 20, 50);
        this.ctx.fillText(`Bubbles: ${gameState.bubbles.length}`, 20, 70);
        this.ctx.fillText(`Score: ${gameState.score}`, 20, 90);
        
        this.ctx.restore();
    }
    
    updateFPS(currentTime) {
        this.frameCount++;
        
        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = Math.round(this.frameCount * 1000 / (currentTime - this.fpsUpdateTime));
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
        }
    }
    
    // Ekran görüntüsü al
    captureScreenshot() {
        return this.canvas.toDataURL('image/png');
    }
    
    // Render ayarlarını güncelle
    updateSettings(settings) {
        if (settings.imageSmoothing !== undefined) {
            this.ctx.imageSmoothingEnabled = settings.imageSmoothing;
        }
        
        if (settings.antialias !== undefined) {
            this.ctx.antialias = settings.antialias;
        }
        
        Helpers.log('Render settings updated', 'debug');
    }
    
    // Renderer'ı yok et
    destroy() {
        // Event listener'ları kaldır
        window.removeEventListener('resize', this.updateCanvasSize);
        
        // Canvas'ı temizle
        this.clear();
        
        Helpers.log('Renderer destroyed', 'debug');
    }
    
    // Renderer durumunu string olarak döndür
    toString() {
        return `Renderer(${this.canvas.width}x${this.canvas.height}, FPS: ${this.fps})`;
    }
}