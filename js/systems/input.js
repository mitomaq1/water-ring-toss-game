import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class InputSystem {
    constructor(gameState, gameEngine) {
        this.gameState = gameState;
        this.gameEngine = gameEngine;
        this.keysPressed = {};
        this.touches = {};
        this.isInitialized = false;
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        if (this.isInitialized) return;
        
        // Buton kontrolleri
        this.setupButtonControls();
        
        // Klavye kontrolleri
        this.setupKeyboardControls();
        
        // Dokunma kontrolleri
        this.setupTouchControls();
        
        // Pencere olayları
        this.setupWindowEvents();
        
        this.isInitialized = true;
        Helpers.log('Input system initialized', 'debug');
    }
    
    setupButtonControls() {
        // Sol buton
        const leftButton = document.getElementById('leftButton');
        if (leftButton) {
            leftButton.addEventListener('mousedown', (e) => this.handleWaterJetPress('left', e));
            leftButton.addEventListener('mouseup', (e) => this.handleWaterJetRelease('left', e));
            leftButton.addEventListener('mouseleave', (e) => this.handleWaterJetRelease('left', e));
            leftButton.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleWaterJetPress('left', e);
            });
            leftButton.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleWaterJetRelease('left', e);
            });
        }
        
        // Sağ buton
        const rightButton = document.getElementById('rightButton');
        if (rightButton) {
            rightButton.addEventListener('mousedown', (e) => this.handleWaterJetPress('right', e));
            rightButton.addEventListener('mouseup', (e) => this.handleWaterJetRelease('right', e));
            rightButton.addEventListener('mouseleave', (e) => this.handleWaterJetRelease('right', e));
            rightButton.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleWaterJetPress('right', e);
            });
            rightButton.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleWaterJetRelease('right', e);
            });
        }
        
        // Oyun kontrol butonları
        this.setupGameControlButtons();
    }
    
    setupGameControlButtons() {
        const startButton = document.getElementById('startButton');
        if (startButton) {
            startButton.addEventListener('click', (e) => this.handleStartGame(e));
        }
        
        const pauseButton = document.getElementById('pauseButton');
        if (pauseButton) {
            pauseButton.addEventListener('click', (e) => this.handlePauseGame(e));
        }
        
        const resetButton = document.getElementById('resetButton');
        if (resetButton) {
            resetButton.addEventListener('click', (e) => this.handleResetGame(e));
        }
    }
    
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }
    
    setupTouchControls() {
        // Canvas üzerinde dokunma kontrolleri
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.addEventListener('touchstart', (e) => this.handleCanvasTouchStart(e));
            canvas.addEventListener('touchmove', (e) => this.handleCanvasTouchMove(e));
            canvas.addEventListener('touchend', (e) => this.handleCanvasTouchEnd(e));
        }
    }
    
    setupWindowEvents() {
        // Pencere odağını kaybettiğinde kontrolleri sıfırla
        window.addEventListener('blur', () => {
            this.resetAllInputs();
        });
        
        // Sayfadan ayrıldığında kontrolleri sıfırla
        window.addEventListener('beforeunload', () => {
            this.resetAllInputs();
        });
    }
    
    handleWaterJetPress(side, event) {
        if (!this.gameState.isPlaying || this.gameState.isPaused) return;
        
        const jet = this.gameState.waterJets.find(j => j.side === side);
        if (jet) {
            jet.activate();
            this.addRippleEffect(side);
            this.playSound('jet-activate');
        }
        
        Helpers.log(`Water jet pressed: ${side}`, 'debug');
    }
    
    handleWaterJetRelease(side, event) {
        const jet = this.gameState.waterJets.find(j => j.side === side);
        if (jet) {
            jet.deactivate();
            this.playSound('jet-deactivate');
        }
        
        Helpers.log(`Water jet released: ${side}`, 'debug');
    }
    
    handleStartGame(event) {
        this.gameState.start();
        this.gameEngine.start();
        this.playSound('game-start');
        this.showStartEffect();
        
        Helpers.log('Game started', 'info');
    }
    
    handlePauseGame(event) {
        this.gameState.pause();
        this.gameEngine.togglePause();
        this.playSound('game-pause');
        this.showPauseEffect();
        
        Helpers.log('Game paused/resumed', 'info');
    }
    
    handleResetGame(event) {
        this.gameState.reset();
        this.gameEngine.reset();
        this.playSound('game-reset');
        this.showResetEffect();
        
        Helpers.log('Game reset', 'info');
    }
    
    handleKeyDown(event) {
        if (!this.gameState.isPlaying || this.gameState.isPaused) {
            // Sadece boşluk ve R tuşlarına izin ver
            if (event.key === ' ' || event.key === 'Space') {
                event.preventDefault();
                this.handlePauseGame(event);
            } else if (event.key === 'r' || event.key === 'R') {
                event.preventDefault();
                this.handleResetGame(event);
            }
            return;
        }
        
        this.keysPressed[event.key] = true;
        
        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.handleWaterJetPress('left', event);
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.handleWaterJetPress('right', event);
                break;
            case ' ':
            case 'Space':
                event.preventDefault();
                this.handlePauseGame(event);
                break;
            case 'r':
            case 'R':
                event.preventDefault();
                this.handleResetGame(event);
                break;
        }
    }
    
    handleKeyUp(event) {
        this.keysPressed[event.key] = false;
        
        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.handleWaterJetRelease('left', event);
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.handleWaterJetRelease('right', event);
                break;
        }
    }
    
    handleCanvasTouchStart(event) {
        if (!this.gameState.isPlaying || this.gameState.isPaused) return;
        
        const touch = event.touches[0];
        const canvas = event.target;
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        // Canvas'ın sol yarısı için sol jet, sağ yarısı için sağ jet
        const side = x < rect.width / 2 ? 'left' : 'right';
        this.handleWaterJetPress(side, event);
        
        // Dokunma bilgisini sakla
        this.touches[touch.identifier] = { side, x, y };
        
        Helpers.log(`Canvas touch start: ${side} at (${x}, ${y})`, 'debug');
    }
    
    handleCanvasTouchMove(event) {
        event.preventDefault();
        
        const touch = event.touches[0];
        if (!this.touches[touch.identifier]) return;
        
        const canvas = event.target;
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        // Dokunma pozisyonunu güncelle
        this.touches[touch.identifier] = { ...this.touches[touch.identifier], x, y };
    }
    
    handleCanvasTouchEnd(event) {
        const touch = event.changedTouches[0];
        if (this.touches[touch.identifier]) {
            const side = this.touches[touch.identifier].side;
            this.handleWaterJetRelease(side, event);
            delete this.touches[touch.identifier];
        }
    }
    
    addRippleEffect(side) {
        const buttonId = side === 'left' ? 'leftButton' : 'rightButton';
        const button = document.getElementById(buttonId);
        const ripple = button?.querySelector('.button-ripple');
        
        if (ripple) {
            ripple.style.animation = 'none';
            setTimeout(() => {
                ripple.style.animation = `ripple ${GAME_CONFIG.UI.ANIMATION_DURATION.BUTTON_RIPPLE}ms ease-out`;
            }, 10);
        }
    }
    
    playSound(soundName) {
        // Ses efektleri (isteğe bağlı)
        // Burada Web Audio API veya HTML5 Audio kullanılabilir
        try {
            const audio = new Audio();
            audio.src = `assets/sounds/${soundName}.mp3`;
            audio.volume = 0.3;
            audio.play().catch(e => {
                // Ses oynatılamazsa sessizce geç
                Helpers.log(`Sound play failed: ${soundName}`, 'warn');
            });
        } catch (error) {
            // Ses dosyası yoksa sessizce geç
            Helpers.log(`Sound file not found: ${soundName}`, 'debug');
        }
    }
    
    showStartEffect() {
        // Başlangıç efekti
        this.showTemporaryMessage('GAME STARTED!', 'success', 1000);
    }
    
    showPauseEffect() {
        // Duraklatma efekti
        const message = this.gameState.isPaused ? 'PAUSED' : 'RESUMED';
        const type = this.gameState.isPaused ? 'warning' : 'success';
        this.showTemporaryMessage(message, type, 1000);
    }
    
    showResetEffect() {
        // Sıfırlama efekti
        this.showTemporaryMessage('GAME RESET', 'info', 1000);
    }
    
    showTemporaryMessage(message, type = 'info', duration = 2000) {
        // Geçici mesaj göster
        const messageDiv = document.createElement('div');
        messageDiv.className = `temporary-message ${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            z-index: 1000;
            animation: fadeInOut ${duration}ms ease-in-out;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, duration);
    }
    
    resetAllInputs() {
        // Tüm girdileri sıfırla
        this.keysPressed = {};
        this.touches = {};
        
        // Su jetlerini kapat
        this.gameState.waterJets.forEach(jet => {
            jet.deactivate();
        });
        
        Helpers.log('All inputs reset', 'debug');
    }
    
    // Girdi durumunu kontrol et
    isKeyPressed(key) {
        return this.keysPressed[key] || false;
    }
    
    // Aktif dokunmaları al
    getActiveTouches() {
        return Object.values(this.touches);
    }
    
    // Input sistemini yok et
    destroy() {
        if (!this.isInitialized) return;
        
        // Event listener'ları kaldır
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        window.removeEventListener('blur', this.resetAllInputs);
        window.removeEventListener('beforeunload', this.resetAllInputs);
        
        // Buton event'lerini kaldır
        const buttons = ['leftButton', 'rightButton', 'startButton', 'pauseButton', 'resetButton'];
        buttons.forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.replaceWith(button.cloneNode(true));
            }
        });
        
        this.isInitialized = false;
        Helpers.log('Input system destroyed', 'debug');
    }
}