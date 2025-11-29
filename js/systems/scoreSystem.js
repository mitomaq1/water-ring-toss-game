import { GAME_CONFIG } from '../config/gameConfig.js';
import { Helpers } from '../utils/helpers.js';

export class ScoreSystem {
    constructor() {
        this.score = 0;
        this.highScore = 0;
        this.combo = 0;
        this.lastScoreTime = 0;
        this.scoreHistory = [];
        this.achievements = [];
        
        this.loadHighScore();
        this.loadAchievements();
        
        Helpers.log('ScoreSystem initialized', 'debug');
    }
    
    addScore(points, multiplier = 1) {
        const actualPoints = Math.round(points * multiplier);
        this.score += actualPoints;
        
        // Combo sistemini kontrol et
        this.updateCombo();
        
        // Skor geçmişini güncelle
        this.updateScoreHistory(actualPoints);
        
        // Başarımları kontrol et
        this.checkAchievements();
        
        // Yüksek skoru güncelle
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
        
        // UI'ı güncelle
        this.updateScoreDisplay();
        
        Helpers.log(`Score added: +${actualPoints} (combo: ${this.combo}x)`, 'debug');
        
        return actualPoints;
    }
    
    updateCombo() {
        const currentTime = Date.now();
        const timeSinceLastScore = currentTime - this.lastScoreTime;
        
        // 2 saniye içinde yeni skor gelirse combo artır
        if (timeSinceLastScore < 2000) {
            this.combo++;
        } else {
            this.combo = 1;
        }
        
        this.lastScoreTime = currentTime;
    }
    
    updateScoreHistory(points) {
        this.scoreHistory.push({
            points: points,
            combo: this.combo,
            timestamp: Date.now()
        });
        
        // Son 50 skoru sakla
        if (this.scoreHistory.length > 50) {
            this.scoreHistory.shift();
        }
    }
    
    checkAchievements() {
        const achievements = [
            {
                id: 'first_ring',
                name: 'First Ring!',
                description: 'Score your first ring',
                condition: () => this.score >= GAME_CONFIG.GAME.SCORE_PER_RING
            },
            {
                id: 'combo_master',
                name: 'Combo Master',
                description: 'Get a 5x combo',
                condition: () => this.combo >= 5
            },
            {
                id: 'high_scorer',
                name: 'High Scorer',
                description: 'Score 1000 points',
                condition: () => this.score >= 1000
            },
            {
                id: 'perfect_level',
                name: 'Perfect Level',
                description: 'Complete a level without losing any rings',
                condition: () => this.checkPerfectLevel()
            },
            {
                id: 'speed_demon',
                name: 'Speed Demon',
                description: 'Score 3 rings in 10 seconds',
                condition: () => this.checkSpeedScore()
            }
        ];
        
        achievements.forEach(achievement => {
            if (!this.hasAchievement(achievement.id) && achievement.condition()) {
                this.unlockAchievement(achievement);
            }
        });
    }
    
    hasAchievement(achievementId) {
        return this.achievements.some(a => a.id === achievementId);
    }
    
    unlockAchievement(achievement) {
        this.achievements.push({
            ...achievement,
            unlockedAt: Date.now()
        });
        
        this.saveAchievements();
        this.showAchievementNotification(achievement);
        
        Helpers.log(`Achievement unlocked: ${achievement.name}`, 'info');
    }
    
    checkPerfectLevel() {
        // Bu fonksiyon GameState tarafından çağrılacak
        return false; // Placeholder
    }
    
    checkSpeedScore() {
        const recentScores = this.scoreHistory.filter(
            entry => Date.now() - entry.timestamp < 10000
        );
        return recentScores.length >= 3;
    }
    
    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon">🏆</div>
            <div class="achievement-content">
                <div class="achievement-title">${achievement.name}</div>
                <div class="achievement-description">${achievement.description}</div>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: white;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            animation: slideInRight 0.5s ease-out;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // 5 saniye sonra kaldır
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease-in';
            setTimeout(() => {
                notification.remove();
            }, 500);
        }, 5000);
    }
    
    updateScoreDisplay() {
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            const formattedScore = Helpers.formatNumber(this.score, GAME_CONFIG.UI.SCORE_DISPLAY_FORMAT);
            scoreElement.textContent = formattedScore;
            
            // Combo efekti
            if (this.combo > 1) {
                scoreElement.classList.add('score-animation');
                setTimeout(() => {
                    scoreElement.classList.remove('score-animation');
                }, GAME_CONFIG.UI.ANIMATION_DURATION.SCORE);
            }
        }
        
        // Güç göstergesini güncelle (düşük güçse uyar)
        this.updatePowerDisplay();
    }
    
    updatePowerDisplay() {
        const powerElement = document.getElementById('power');
        if (powerElement) {
            const powerPercentage = Math.round(this.getPowerMultiplier() * 100);
            const formattedPower = Helpers.formatNumber(powerPercentage, GAME_CONFIG.UI.POWER_DISPLAY_FORMAT);
            powerElement.textContent = formattedPower;
            
            // Düşük güçte uyarı efekti
            if (powerPercentage < 50) {
                powerElement.classList.add('power-low');
            } else {
                powerElement.classList.remove('power-low');
            }
        }
    }
    
    getPowerMultiplier() {
        // Bu değer GameState tarafından sağlanacak
        return 1.0; // Placeholder
    }
    
    reset() {
        this.score = 0;
        this.combo = 0;
        this.lastScoreTime = 0;
        this.scoreHistory = [];
        
        this.updateScoreDisplay();
        Helpers.log('ScoreSystem reset', 'debug');
    }
    
    saveHighScore() {
        Helpers.saveToLocalStorage('waterRingToss_highScore', this.highScore);
    }
    
    loadHighScore() {
        this.highScore = Helpers.loadFromLocalStorage('waterRingToss_highScore', 0);
    }
    
    saveAchievements() {
        Helpers.saveToLocalStorage('waterRingToss_achievements', this.achievements);
    }
    
    loadAchievements() {
        this.achievements = Helpers.loadFromLocalStorage('waterRingToss_achievements', []);
    }
    
    // Skor istatistikleri
    getScoreStats() {
        if (this.scoreHistory.length === 0) return null;
        
        const totalPoints = this.scoreHistory.reduce((sum, entry) => sum + entry.points, 0);
        const averagePoints = totalPoints / this.scoreHistory.length;
        const maxCombo = Math.max(...this.scoreHistory.map(entry => entry.combo));
        
        return {
            totalScore: this.score,
            highScore: this.highScore,
            averagePoints: Math.round(averagePoints),
            maxCombo: maxCombo,
            currentCombo: this.combo,
            totalScores: this.scoreHistory.length,
            achievementsUnlocked: this.achievements.length
        };
    }
    
    // Skor tablosu
    getLeaderboard() {
        const leaderboard = Helpers.loadFromLocalStorage('waterRingToss_leaderboard', []);
        
        return leaderboard
            .sort((a, b) => b.score - a.score)
            .slice(0, 10); // İlk 10 skor
    }
    
    addToLeaderboard(playerName) {
        const leaderboard = this.getLeaderboard();
        
        leaderboard.push({
            name: playerName,
            score: this.score,
            level: this.getCurrentLevel(), // GameState tarafından sağlanacak
            timestamp: Date.now()
        });
        
        // Sırala ve ilk 10'u sakla
        leaderboard.sort((a, b) => b.score - a.score);
        const top10 = leaderboard.slice(0, 10);
        
        Helpers.saveToLocalStorage('waterRingToss_leaderboard', top10);
        
        return top10;
    }
    
    getCurrentLevel() {
        // Bu değer GameState tarafından sağlanacak
        return 1; // Placeholder
    }
    
    // Skor sistemini yok et
    destroy() {
        this.saveHighScore();
        this.saveAchievements();
        
        Helpers.log('ScoreSystem destroyed', 'debug');
    }
    
    // Skor durumunu string olarak döndür
    toString() {
        const stats = this.getScoreStats();
        return `ScoreSystem(${this.score}, combo: ${this.combo}x, high: ${this.highScore})`;
    }
}