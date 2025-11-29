import { GAME_CONFIG } from '../config/gameConfig.js';
import { Ring } from '../objects/ring.js';
import { Peg } from '../objects/peg.js';
import { WaterJet } from '../objects/waterJet.js';
import { Bubble } from '../objects/bubble.js';
import { Helpers } from '../utils/helpers.js';

export class GameState {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.rings = [];
        this.pegs = [];
        this.bubbles = [];
        this.waterJets = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.gameOver = false;
        this.ringsRemaining = 0;
        this.jetPowerMultiplier = 1.0;
        this.levelRingsCount = 0;
        this.startTime = null;
        this.elapsedTime = 0;
        this.highScore = this.loadHighScore();
        
        Helpers.log('GameState initialized', 'debug');
    }
    
    initializeLevel(canvasWidth, canvasHeight, physicsEngine) {
        // Mevcut nesneleri temizle
        this.clearLevel(physicsEngine);
        
        // Su jetlerini oluştur
        this.waterJets = [
            new WaterJet('left', canvasWidth * 0.25, canvasHeight - 50, physicsEngine),
            new WaterJet('right', canvasWidth * 0.75, canvasHeight - 50, physicsEngine)
        ];
        
        // Peg'leri oluştur
        this.pegs = [
            new Peg(canvasWidth * 0.35, canvasHeight * 0.7, physicsEngine),
            new Peg(canvasWidth * 0.65, canvasHeight * 0.7, physicsEngine)
        ];
        
        // Halkaları oluştur
        const ringCount = this.calculateRingCount();
        this.levelRingsCount = ringCount;
        this.ringsRemaining = ringCount;
        
        for (let i = 0; i < ringCount; i++) {
            const color = GAME_CONFIG.RING.COLORS[i % GAME_CONFIG.RING.COLORS.length];
            const x = canvasWidth * 0.2 + (i * canvasWidth * 0.6 / ringCount);
            const y = canvasHeight * 0.2 + Math.random() * canvasHeight * 0.2;
            
            const ring = new Ring(x, y, color, physicsEngine);
            this.rings.push(ring);
        }
        
        // Güç çarpanını ayarla
        this.jetPowerMultiplier = this.calculatePowerMultiplier();
        
        // Zamanlayıcıyı sıfırla
        this.startTime = Date.now();
        
        Helpers.log(`Level ${this.level} initialized with ${ringCount} rings`, 'info');
    }
    
    calculateRingCount() {
        return Math.min(
            GAME_CONFIG.GAME.INITIAL_RINGS + this.level - 1,
            GAME_CONFIG.GAME.MAX_RINGS
        );
    }
    
    calculatePowerMultiplier() {
        return Math.max(
            GAME_CONFIG.GAME.MIN_POWER_MULTIPLIER,
            1.0 - (this.level - 1) * GAME_CONFIG.GAME.POWER_DECREASE_PER_LEVEL
        );
    }
    
    clearLevel(physicsEngine) {
        // Tüm nesneleri dünyadan kaldır
        const world = physicsEngine.getEngine().world;
        
        this.rings.forEach(ring => ring.removeFromWorld(world));
        this.pegs.forEach(peg => peg.removeFromWorld(world));
        this.bubbles.forEach(bubble => bubble.removeFromWorld(world));
        
        // Dizileri temizle
        this.rings = [];
        this.pegs = [];
        this.bubbles = [];
        this.waterJets = [];
        
        Helpers.log('Level cleared', 'debug');
    }
    
    nextLevel() {
        this.level++;
        this.gameOver = false;
        this.saveHighScore();
        Helpers.log(`Advanced to level ${this.level}`, 'info');
        return this;
    }
    
    reset() {
        this.score = 0;
        this.level = 1;
        this.isPlaying = false;
        this.isPaused = false;
        this.gameOver = false;
        this.ringsRemaining = 0;
        this.jetPowerMultiplier = 1.0;
        this.levelRingsCount = 0;
        this.startTime = null;
        this.elapsedTime = 0;
        
        // Mevcut nesneleri temizle
        this.rings = [];
        this.pegs = [];
        this.bubbles = [];
        this.waterJets = [];
        
        Helpers.log('Game state reset', 'info');
        return this;
    }
    
    start() {
        this.isPlaying = true;
        this.isPaused = false;
        this.gameOver = false;
        this.startTime = Date.now();
        
        Helpers.log('Game started', 'info');
    }
    
    pause() {
        if (!this.isPlaying) return;
        
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            // Duraklatıldığında süreyi kaydet
            this.elapsedTime += Date.now() - this.startTime;
        } else {
            // Devam ettiğinde zamanlayıcıyı sıfırla
            this.startTime = Date.now();
        }
        
        Helpers.log(`Game ${this.isPaused ? 'paused' : 'resumed'}`, 'info');
    }
    
    updateScore(points) {
        this.score += points;
        
        // Yüksek skoru kontrol et
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
        
        Helpers.log(`Score updated: +${points} (total: ${this.score})`, 'debug');
    }
    
    addBubble(bubble) {
        this.bubbles.push(bubble);
        
        // Baloncuk sayısını sınırla
        if (this.bubbles.length > GAME_CONFIG.PERFORMANCE.MAX_BUBBLES) {
            const oldestBubble = this.bubbles.shift();
            oldestBubble.destroy();
        }
    }
    
    removeBubble(bubble) {
        const index = this.bubbles.indexOf(bubble);
        if (index > -1) {
            this.bubbles.splice(index, 1);
            bubble.destroy();
        }
    }
    
    update(deltaTime) {
        if (!this.isPlaying || this.isPaused) return;
        
        // Geçen süreyi güncelle
        if (this.startTime) {
            this.elapsedTime += deltaTime;
        }
        
        // Su jetlerini güncelle
        this.waterJets.forEach(jet => {
            jet.update(deltaTime);
        });
        
        // Halkaları güncelle
        this.rings.forEach(ring => {
            // Peg'lerin yakınlığını kontrol et
            this.pegs.forEach(peg => {
                peg.checkRingProximity(ring);
            });
        });
        
        // Baloncukları güncelle
        this.bubbles = this.bubbles.filter(bubble => {
            const shouldKeep = bubble.update(deltaTime);
            if (!shouldKeep) {
                bubble.removeFromWorld(this.getPhysicsWorld());
            }
            return shouldKeep;
        });
        
        // Oyun durumunu kontrol et
        this.checkGameStatus();
    }
    
    checkGameStatus() {
        if (this.ringsRemaining === 0 && !this.gameOver) {
            if (this.checkWinCondition()) {
                // Seviye tamamlandı
                this.onLevelComplete();
            } else if (this.checkLoseCondition()) {
                // Oyun bitti
                this.onGameOver();
            }
        }
    }
    
    checkWinCondition() {
        return this.rings.every(ring => ring.isScored);
    }
    
    checkLoseCondition() {
        return !this.rings.every(ring => ring.isScored);
    }
    
    onLevelComplete() {
        this.updateScore(GAME_CONFIG.GAME.SCORE_PER_RING * this.levelRingsCount);
        this.showLevelCompleteEffect();
        
        setTimeout(() => {
            this.nextLevel();
        }, GAME_CONFIG.UI.ANIMATION_DURATION.LEVEL_COMPLETE);
    }
    
    onGameOver() {
        this.gameOver = true;
        this.isPlaying = false;
        this.saveHighScore();
        this.showGameOverEffect();
        
        Helpers.log(`Game over - Final score: ${this.score}`, 'info');
    }
    
    showLevelCompleteEffect() {
        const message = document.createElement('div');
        message.className = 'level-complete';
        message.textContent = `LEVEL ${this.level} COMPLETE!`;
        message.innerHTML += `<br>Score: ${this.score}`;
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, GAME_CONFIG.UI.ANIMATION_DURATION.LEVEL_COMPLETE);
    }
    
    showGameOverEffect() {
        const message = document.createElement('div');
        message.className = 'game-over';
        message.innerHTML = `
            GAME OVER!<br>
            Final Score: ${this.score}<br>
            High Score: ${this.highScore}<br>
            Level Reached: ${this.level}
        `;
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, GAME_CONFIG.UI.ANIMATION_DURATION.GAME_OVER);
    }
    
    getPhysicsWorld() {
        // Fizik dünyasına erişim (gameEngine üzerinden)
        return null; // Bu, gameEngine tarafından sağlanacak
    }
    
    saveHighScore() {
        Helpers.saveToLocalStorage('waterRingToss_highScore', this.highScore);
    }
    
    loadHighScore() {
        return Helpers.loadFromLocalStorage('waterRingToss_highScore', 0);
    }
    
    getElapsedTime() {
        if (this.startTime && !this.isPaused) {
            return this.elapsedTime + (Date.now() - this.startTime);
        }
        return this.elapsedTime;
    }
    
    getFormattedTime() {
        return Helpers.formatTime(this.getElapsedTime());
    }
    
    // Oyun durumunu kontrol et
    getState() {
        return {
            score: this.score,
            level: this.level,
            highScore: this.highScore,
            ringsRemaining: this.ringsRemaining,
            levelRingsCount: this.levelRingsCount,
            jetPowerMultiplier: this.jetPowerMultiplier,
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            gameOver: this.gameOver,
            elapsedTime: this.getElapsedTime(),
            formattedTime: this.getFormattedTime(),
            ringCount: this.rings.length,
            pegCount: this.pegs.length,
            bubbleCount: this.bubbles.length,
            waterJetCount: this.waterJets.length
        };
    }
    
    // Oyun durumunu string olarak döndür
    toString() {
        const state = this.getState();
        return `GameState(L${state.level}, S${state.score}, ${state.isPlaying ? 'Playing' : 'Stopped'})`;
    }
}