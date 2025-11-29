import { Engine, Render, World, Bodies, Events, Body, Vector } from 'matter-js';
import { GAME_CONFIG } from '../config/gameConfig.js';
import { VectorUtils } from '../utils/vectors.js';
import { Helpers } from '../utils/helpers.js';

export class PhysicsEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.engine = null;
        this.render = null;
        this.defaultBodyOptions = {};
        
        this.initializeEngine();
        this.createBoundaries();
    }
    
    initializeEngine() {
        // Matter.js motorunu oluştur
        this.engine = Engine.create();
        
        // Fizik ayarlarını yaplandır
        this.engine.gravity.y = GAME_CONFIG.PHYSICS.GRAVITY;
        
        // Varsayılan cisim ayarları
        this.defaultBodyOptions = {
            friction: GAME_CONFIG.PHYSICS.FRICTION,
            frictionAir: GAME_CONFIG.PHYSICS.FRICTION_AIR,
            restitution: GAME_CONFIG.PHYSICS.RESTITUTION,
        };
        
        Helpers.log('Physics engine initialized', 'debug');
    }
    
    createBoundaries() {
        const { CANVAS_WIDTH, CANVAS_HEIGHT } = GAME_CONFIG;
        const thickness = 50;
        
        // Duvarları oluştur
        this.walls = [
            // Sol duvar
            Bodies.rectangle(-thickness/2, CANVAS_HEIGHT/2, thickness, CANVAS_HEIGHT, { 
                isStatic: true,
                render: { fillStyle: '#8B4513' },
                label: 'wall-left'
            }),
            // Sağ duvar
            Bodies.rectangle(CANVAS_WIDTH + thickness/2, CANVAS_HEIGHT/2, thickness, CANVAS_HEIGHT, { 
                isStatic: true,
                render: { fillStyle: '#8B4513' },
                label: 'wall-right'
            }),
            // Alt duvar
            Bodies.rectangle(CANVAS_WIDTH/2, CANVAS_HEIGHT + thickness/2, CANVAS_WIDTH, thickness, { 
                isStatic: true,
                render: { fillStyle: '#8B4513' },
                label: 'wall-bottom'
            }),
        ];
        
        World.add(this.engine.world, this.walls);
        Helpers.log('Boundaries created', 'debug');
    }
    
    createRing(x, y, color) {
        const { RADIUS, THICKNESS, SEGMENTS } = GAME_CONFIG.RING;
        const parts = [];
        
        // Halkayı oluşturan daireleri oluştur
        for (let i = 0; i < SEGMENTS; i++) {
            const angle = (i / SEGMENTS) * Math.PI * 2;
            const px = x + Math.cos(angle) * RADIUS;
            const py = y + Math.sin(angle) * RADIUS;
            
            const circle = Bodies.circle(px, py, THICKNESS/2, {
                render: {
                    fillStyle: color,
                    strokeStyle: this.getDarkerColor(color),
                    lineWidth: 1,
                },
                ...this.defaultBodyOptions,
                label: 'ring-segment'
            });
            
            parts.push(circle);
        }
        
        // Compound body oluştur
        const body = Body.create({
            parts: parts,
            render: {
                visible: false, // Parçaların kendi render'ını kullan
            },
            label: 'ring'
        });
        
        return body;
    }
    
    createPeg(x, y) {
        const { WIDTH, HEIGHT, COLOR, BORDER_COLOR } = GAME_CONFIG.PEG;
        
        return Bodies.rectangle(x, y, WIDTH, HEIGHT, {
            isStatic: true,
            render: {
                fillStyle: COLOR,
                strokeStyle: BORDER_COLOR,
                lineWidth: 2,
            },
            ...this.defaultBodyOptions,
            label: 'peg'
        });
    }
    
    createBubble(x, y) {
        const { BUBBLE_MIN_RADIUS, BUBBLE_MAX_RADIUS } = GAME_CONFIG.VISUAL;
        const radius = Helpers.random(BUBBLE_MIN_RADIUS, BUBBLE_MAX_RADIUS);
        
        return Bodies.circle(x, y, radius, {
            render: {
                fillStyle: 'rgba(255, 255, 255, 0.6)',
                strokeStyle: 'rgba(255, 255, 255, 0.8)',
                lineWidth: 1,
            },
            frictionAir: 0.01,
            restitution: 0.8,
            friction: 0.1,
            label: 'bubble'
        });
    }
    
    applyWaterJetForce(body, jetX, jetY, powerMultiplier = 1.0) {
        const { POWER, TURBULENCE, RANGE } = GAME_CONFIG.WATER_JET;
        
        const distance = VectorUtils.distance(body.position, { x: jetX, y: jetY });
        
        // Sadece yakındaki cisimlere kuvvet uygula
        if (distance < RANGE) {
            const forceMagnitude = Helpers.calculateForce(distance, POWER * powerMultiplier, RANGE);
            const direction = VectorUtils.normalize(VectorUtils.subtract(body.position, { x: jetX, y: jetY }));
            
            // Yukarı doğru kuvvet + turbülans
            const turbulence = Helpers.createTurbulence(TURBULENCE);
            const forceVector = VectorUtils.add(
                VectorUtils.multiply(direction, forceMagnitude * 0.3),
                { x: 0, y: -Math.abs(forceMagnitude) }
            );
            
            const finalForce = VectorUtils.add(forceVector, turbulence);
            
            Body.applyForce(body, body.position, finalForce);
        }
    }
    
    checkRingScore(ringBody, pegBodies) {
        const { SCORE_THRESHOLD, VELOCITY_THRESHOLD } = GAME_CONFIG.RING;
        
        for (const pegBody of pegBodies) {
            const distance = VectorUtils.distance(ringBody.position, pegBody.position);
            const velocity = Math.sqrt(ringBody.velocity.x ** 2 + ringBody.velocity.y ** 2);
            
            // Halka peg'in yakınında ve yavaş hareket ediyorsa skor say
            if (distance < SCORE_THRESHOLD && velocity < VELOCITY_THRESHOLD) {
                return true;
            }
        }
        return false;
    }
    
    isRingOutOfBounds(ringBody) {
        return ringBody.position.y > GAME_CONFIG.CANVAS_HEIGHT - 20;
    }
    
    updateBubble(bubbleBody) {
        // Baloncukları yukarı doğru hareket ettir
        Body.setPosition(bubbleBody, {
            x: bubbleBody.position.x,
            y: bubbleBody.position.y - GAME_CONFIG.VISUAL.BUBBLE_RISE_SPEED
        });
        
        // Baloncukların yaşam süresini kontrol et
        return bubbleBody.position.y > 0;
    }
    
    getDarkerColor(color) {
        // Renk kodunu daha koyu hale getir
        const colorMap = {
            '#FF4444': '#CC0000',
            '#44FF44': '#00CC00',
            '#FFFF44': '#CCCC00',
        };
        return colorMap[color] || '#000000';
    }
    
    // Fizik dünyasını temizle
    clearWorld() {
        const allBodies = Matter.Composite.allBodies(this.engine.world);
        const nonWallBodies = allBodies.filter(body => !body.label.includes('wall'));
        World.remove(this.engine.world, nonWallBodies);
    }
    
    // Fizik motorunu güncelle
    update(deltaTime) {
        Engine.update(this.engine, deltaTime);
    }
    
    // Fizik motorunu al
    getEngine() {
        return this.engine;
    }
    
    // Render'ı al
    getRender() {
        return this.render;
    }
    
    // Çarpışma olaylarını dinle
    onCollision(callback) {
        Events.on(this.engine, 'collisionStart', callback);
    }
    
    // Çarpışma olay dinleyicisini kaldır
    offCollision(callback) {
        Events.off(this.engine, 'collisionStart', callback);
    }
    
    // Motoru yok et
    destroy() {
        if (this.engine) {
            Engine.clear(this.engine);
            this.engine = null;
        }
        if (this.render) {
            Render.stop(this.render);
            this.render = null;
        }
        Helpers.log('Physics engine destroyed', 'debug');
    }
}