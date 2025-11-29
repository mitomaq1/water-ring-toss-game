import { Engine, Render, Runner, World, Events } from 'matter-js';
import { GAME_CONFIG } from '../config/gameConfig.js';
import { GameState } from '../systems/gameState.js';
import { InputSystem } from '../systems/input.js';
import { ScoreSystem } from '../systems/scoreSystem.js';
import { EffectsSystem } from '../systems/effects.js';
import { Ring } from '../objects/ring.js';
import { Peg } from '../objects/peg.js';
import { WaterJet } from '../objects/waterJet.js';
import { Bubble } from '../objects/bubble.js';
import { Helpers } from '../utils/helpers.js';

export class GameEngine {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.physicsEngine = null;
        this.gameState = null;
        this.inputSystem = null;
        this.scoreSystem = null;
        this.effectsSystem = null;
        this.renderer = null;
        this.render = null;
        this.runner = null;
        this.isRunning = false;
        this.lastUpdateTime = 0;
        this.animationId = null;
        
        this.initializeEngine();
        this.initializeGame();
        
        Helpers.log('GameEngine initialized', 'info');
    }
    
    initializeEngine() {
        // Fizik motorunu oluştur
        this.physicsEngine = new PhysicsEngine(this.canvas);
        
        // Matter.js render'ı oluştur (gelişme için)
        this.render = Render.create({
            canvas: this.canvas,
            engine: this.physicsEngine.getEngine(),
            options: {
                width: GAME_CONFIG.CANVAS_WIDTH,
                height: GAME_CONFIG.CANVAS_HEIGHT,
                wireframes: false,
                background: 'transparent',
                showVelocity: false,
                showAngleIndicator: false,
            },
        });
        
        // Runner oluştur
        this.runner = Runner.create();
        
        // Olay dinleyicilerini kur
        this.setupEventListeners();
    }
    
    initializeGame() {
        // Oyun durumunu oluştur
        this.gameState = new GameState();
        
        // Sistemleri oluştur
        this.inputSystem = new InputSystem(this.gameState, this);
        this.scoreSystem = new ScoreSystem();
        this.effectsSystem = new EffectsSystem();
        
        // Renderer'ı oluştur
        this.renderer = new Renderer(this.canvas, this.physicsEngine);
        
        // İlk seviyeyi başlat
        this.gameState.initializeLevel(
            GAME_CONFIG.CANVAS_WIDTH,
            GAME_CONFIG.CANVAS_HEIGHT,
            this.physicsEngine
        );
        
        // Nesneleri dünyaya ekle
        this.addObjectsToWorld();
        
        // UI'ı güncelle
        this.updateUI();
        
        // Başlangıç ekranını göster
        this.showStartScreen();
    }
    
    setupEventListeners() {
        // Çarpışma olayları
        this.physicsEngine.onCollision((event) => {
            this.handleCollision(event);
        });
        
        // Pencere olayları
        window.addEventListener('beforeunload', () => {
            this.destroy();
        });
        
        // Visibility change (sekme değişimi)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.gameState.isPlaying && !this.gameState.isPaused) {
                this.gameState.pause();
                this.inputSystem.showPauseEffect();
            }
        });
    }
    
    handleCollision(event) {
        const pairs = event.pairs;
        
        pairs.forEach(pair => {
            const bodyA = pair.bodyA;
            const bodyB = pair.bodyB;
            
            // Halka-peg çarpışması
            if ((bodyA.label === 'ring' && bodyB.label === 'peg') ||
                (bodyB.label === 'ring' && bodyA.label === 'peg')) {
                
                const ringBody = bodyA.label === 'ring' ? bodyA : bodyB;
                const pegBody = bodyB.label === 'peg' ? bodyB : bodyA;
                
                // Ring nesnesini bul
                const ring = this.gameState.rings.find(r => r.body === ringBody);
                if (ring && !ring.isScored) {
                    // Skor kontrolü
                    if (ring.checkScore(this.gameState.pegs)) {
                        this.onRingScored(ring);
                    }
                }
            }
            
            // Baloncuk çarpışmaları
            if (bodyA.label === 'bubble' || bodyB.label === 'bubble') {
                const bubbleBody = bodyA.label === 'bubble' ? bodyA : bodyB;
                const bubble = this.gameState.bubbles.find(b => b.body === bubbleBody);
                
                if (bubble) {
                    // Baloncukları birleştir
                    const otherBubbleBody = bodyA.label === 'bubble' ? bodyB : bodyA;
                    if (otherBubbleBody.label === 'bubble') {
                        const otherBubble = this.gameState.bubbles.find(b => b.body === otherBubbleBody);
                        if (otherBubble) {
                            bubble.mergeWith(otherBubble);
                            this.gameState.removeBubble(otherBubble);
                        }
                    }
                }
            }
        });
    }
    
    onRingScored(ring) {
        // Skor ekle
        const scoreMultiplier = this.gameState.jetPowerMultiplier;
        this.scoreSystem.addScore(GAME_CONFIG.GAME.SCORE_PER_RING, scoreMultiplier);
        
        // Oyun durumunu güncelle
        this.gameState.ringsRemaining--;
        
        // Efekt oluştur
        this.effectsSystem.createScorePopup(
            ring.getPosition().x,
            ring.getPosition().y,
            GAME_CONFIG.GAME.SCORE_PER_RING
        );
        
        // Splash efekti
        this.effectsSystem.createSplash(
            ring.getPosition().x,
            ring.getPosition().y
        );
        
        // UI'ı güncelle
        this.updateUI();
        
        Helpers.log(`Ring scored: ${ring.id}`, 'info');
    }
    
    addObjectsToWorld() {
        const world = this.physicsEngine.getEngine().world;
        
        // Peg'leri ekle
        this.gameState.pegs.forEach(peg => {
            peg.addToWorld(world);
        });
        
        // Halkaları ekle
        this.gameState.rings.forEach(ring => {
            ring.addToWorld(world);
        });
        
        // Baloncukları ekle
        this.gameState.bubbles.forEach(bubble => {
            bubble.addToWorld(world);
        });
        
        Helpers.log('Objects added to world', 'debug');
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.gameState.start();
        
        // Matter.js motorunu başlat
        Render.run(this.render);
        Runner.run(this.runner, this.physicsEngine.getEngine());
        
        // Oyun döngüsünü başlat
        this.startGameLoop();
        
        // Başlangıç ekranını gizle
        this.hideStartScreen();
        
        // UI'ı güncelle
        this.updateUI();
        
        Helpers.log('Game started', 'info');
    }
    
    togglePause() {
        if (!this.gameState.isPlaying) return;
        
        this.gameState.pause();
        
        if (this.gameState.isPaused) {
            // Duraklat
            Runner.stop(this.runner);
            this.showPauseScreen();
        } else {
            // Devam ettir
            Runner.run(this.runner, this.physicsEngine.getEngine());
            this.hidePauseScreen();
        }
        
        this.updateUI();
    }
    
    reset() {
        // Oyunu durdur
        this.stop();
        
        // Oyun durumunu sıfırla
        this.gameState.reset();
        this.scoreSystem.reset();
        this.effectsSystem.clear();
        
        // Fizik dünyasını temizle
        this.physicsEngine.clearWorld();
        
        // Yeni seviyeyi başlat
        this.gameState.initializeLevel(
            GAME_CONFIG.CANVAS_WIDTH,
            GAME_CONFIG.CANVAS_HEIGHT,
            this.physicsEngine
        );
        
        // Nesneleri dünyaya ekle
        this.addObjectsToWorld();
        
        // Başlangıç ekranını göster
        this.showStartScreen();
        
        // UI'ı güncelle
        this.updateUI();
        
        Helpers.log('Game reset', 'info');
    }
    
    stop() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        
        // Oyun döngüsünü durdur
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Matter.js motorunu durdur
        Render.stop(this.render);
        Runner.stop(this.runner);
        
        Helpers.log('Game stopped', 'info');
    }
    
    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (!this.isRunning) return;
            
            const deltaTime = currentTime - this.lastUpdateTime;
            
            // Oyunu güncelle
            this.update(deltaTime);
            
            // Render et
            this.render();
            
            this.lastUpdateTime = currentTime;
            this.animationId = requestAnimationFrame(gameLoop);
        };
        
        this.animationId = requestAnimationFrame(gameLoop);
    }
    
    update(deltaTime) {
        if (!this.gameState.isPlaying || this.gameState.isPaused) return;
        
        // Oyun durumunu güncelle
        this.gameState.update(deltaTime);
        
        // Su jetlerini uygula
        this.gameState.waterJets.forEach(jet => {
            if (jet.isActive) {
                this.gameState.rings.forEach(ring => {
                    jet.applyForce(ring, this.gameState.jetPowerMultiplier);
                });
                
                // Baloncuklar oluştur
                if (Math.random() < GAME_CONFIG.WATER_JET.BUBBLE_SPAWN_RATE) {
                    const bubble = new Bubble(jet.x, jet.y, this.physicsEngine);
                    this.gameState.addBubble(bubble);
                    bubble.addToWorld(this.physicsEngine.getEngine().world);
                }
            }
        });
        
        // Baloncukları güncelle
        this.gameState.bubbles = this.gameState.bubbles.filter(bubble => {
            const shouldKeep = this.physicsEngine.updateBubble(bubble.body);
            if (!shouldKeep) {
                bubble.removeFromWorld(this.physicsEngine.getEngine().world);
            }
            return shouldKeep;
        });
        
        // Dibe düşen halkaları kontrol et
        this.checkOutOfBoundsRings();
        
        // Efektleri güncelle
        this.effectsSystem.update(deltaTime);
        
        // UI'ı güncelle
        this.updateUI();
    }
    
    checkOutOfBoundsRings() {
        const world = this.physicsEngine.getEngine().world;
        
        this.gameState.rings = this.gameState.rings.filter(ring => {
            if (ring.isOutOfBounds() && !ring.isScored) {
                // Dibe düştü
                this.gameState.ringsRemaining--;
                ring.removeFromWorld(world);
                
                // Splash efekti
                this.effectsSystem.createSplash(
                    ring.getPosition().x,
                    ring.getPosition().y,
                    { color: 'rgba(255, 255, 255, 0.3)' }
                );
                
                return false;
            }
            return true;
        });
    }
    
    render() {
        // Renderer'ı kullanarak render et
        this.renderer.render(this.gameState, this.effectsSystem);
    }
    
    updateUI() {
        // Skor göstergesi
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            const formattedScore = Helpers.formatNumber(
                this.gameState.score, 
                GAME_CONFIG.UI.SCORE_DISPLAY_FORMAT
            );
            scoreElement.textContent = formattedScore;
        }
        
        // Seviye göstergesi
        const levelElement = document.getElementById('level');
        if (levelElement) {
            const formattedLevel = Helpers.formatNumber(
                this.gameState.level, 
                GAME_CONFIG.UI.LEVEL_DISPLAY_FORMAT
            );
            levelElement.textContent = formattedLevel;
        }
        
        // Güç göstergesi
        const powerElement = document.getElementById('power');
        if (powerElement) {
            const powerPercentage = Math.round(this.gameState.jetPowerMultiplier * 100);
            const formattedPower = Helpers.formatNumber(
                powerPercentage, 
                GAME_CONFIG.UI.POWER_DISPLAY_FORMAT
            );
            powerElement.textContent = formattedPower;
            
            // Düşük güçte uyarı
            if (powerPercentage < 50) {
                powerElement.classList.add('power-low');
            } else {
                powerElement.classList.remove('power-low');
            }
        }
    }
    
    showStartScreen() {
        const overlay = this.effectsSystem.createScreenOverlay(
            'start',
            'Use LEFT/RIGHT arrows or buttons to control water jets!',
            { duration: 999999 }
        );
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(overlay);
    }
    
    hideStartScreen() {
        const overlays = document.querySelectorAll('.start-screen');
        overlays.forEach(overlay => overlay.remove());
    }
    
    showPauseScreen() {
        const overlay = this.effectsSystem.createScreenOverlay(
            'pause',
            'Game Paused',
            { duration: 999999 }
        );
        
        const screenFrame = document.querySelector('.screen-frame');
        screenFrame.appendChild(overlay);
    }
    
    hidePauseScreen() {
        const overlays = document.querySelectorAll('.pause-screen');
        overlays.forEach(overlay => overlay.remove());
    }
    
    // Oyun motorunu yok et
    destroy() {
        this.stop();
        
        // Sistemleri yok et
        if (this.inputSystem) {
            this.inputSystem.destroy();
        }
        
        if (this.scoreSystem) {
            this.scoreSystem.destroy();
        }
        
        if (this.effectsSystem) {
            this.effectsSystem.destroy();
        }
        
        if (this.renderer) {
            this.renderer.destroy();
        }
        
        if (this.physicsEngine) {
            this.physicsEngine.destroy();
        }
        
        Helpers.log('GameEngine destroyed', 'info');
    }
    
    // Oyun motoru durumunu string olarak döndür
    toString() {
        return `GameEngine(running: ${this.isRunning}, level: ${this.gameState?.level || 0})`;
    }
}