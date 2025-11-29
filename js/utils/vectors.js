// Vektör hesaplamaları için yardımcı fonksiyonlar
export class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    
    // Vektör toplama
    add(vector) {
        return new Vector2D(this.x + vector.x, this.y + vector.y);
    }
    
    // Vektör çıkarma
    subtract(vector) {
        return new Vector2D(this.x - vector.x, this.y - vector.y);
    }
    
    // Vektör çarpma (skaler)
    multiply(scalar) {
        return new Vector2D(this.x * scalar, this.y * scalar);
    }
    
    // Vektör bölme (skaler)
    divide(scalar) {
        if (scalar === 0) return new Vector2D(0, 0);
        return new Vector2D(this.x / scalar, this.y / scalar);
    }
    
    // Vektör uzunluğu
    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    
    // Vektör normalizasyonu
    normalize() {
        const mag = this.magnitude();
        if (mag === 0) return new Vector2D(0, 0);
        return this.divide(mag);
    }
    
    // Vektör dot product
    dot(vector) {
        return this.x * vector.x + this.y * vector.y;
    }
    
    // İki vektör arasındaki mesafe
    distance(vector) {
        return this.subtract(vector).magnitude();
    }
    
    // Açı hesaplama (radyan)
    angle() {
        return Math.atan2(this.y, this.x);
    }
    
    // İki vektör arasındaki açı
    angleBetween(vector) {
        const dotProduct = this.dot(vector);
        const magnitudes = this.magnitude() * vector.magnitude();
        if (magnitudes === 0) return 0;
        return Math.acos(dotProduct / magnitudes);
    }
    
    // Vektörü kopyalama
    clone() {
        return new Vector2D(this.x, this.y);
    }
    
    // String representation
    toString() {
        return `Vector2D(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
    }
}

// Matter.js Vector sınıfı ile uyumlu yardımcı fonksiyonlar
export const VectorUtils = {
    // Matter.js Vector oluşturma
    create(x, y) {
        return { x, y };
    },
    
    // Vektör toplama
    add(v1, v2) {
        return { x: v1.x + v2.x, y: v1.y + v2.y };
    },
    
    // Vektör çıkarma
    subtract(v1, v2) {
        return { x: v1.x - v2.x, y: v1.y - v2.y };
    },
    
    // Vektör çarpma (skaler)
    multiply(vector, scalar) {
        return { x: vector.x * scalar, y: vector.y * scalar };
    },
    
    // Vektör uzunluğu
    magnitude(vector) {
        return Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    },
    
    // Vektör normalizasyonu
    normalize(vector) {
        const mag = this.magnitude(vector);
        if (mag === 0) return { x: 0, y: 0 };
        return { x: vector.x / mag, y: vector.y / mag };
    },
    
    // İki nokta arasındaki mesafe
    distance(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    // Açı hesaplama (radyan)
    angle(vector) {
        return Math.atan2(vector.y, vector.x);
    },
    
    // Rastgele vektör oluşturma
    random(magnitude = 1) {
        const angle = Math.random() * Math.PI * 2;
        return {
            x: Math.cos(angle) * magnitude,
            y: Math.sin(angle) * magnitude
        };
    },
    
    // Vektör rotasyonu
    rotate(vector, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: vector.x * cos - vector.y * sin,
            y: vector.x * sin + vector.y * cos
        };
    },
    
    // Vektörü belirli bir açıya yönlendirme
    setAngle(vector, angle) {
        const mag = this.magnitude(vector);
        return {
            x: Math.cos(angle) * mag,
            y: Math.sin(angle) * mag
        };
    },
    
    // Lineer interpolasyon
    lerp(v1, v2, t) {
        return {
            x: v1.x + (v2.x - v1.x) * t,
            y: v1.y + (v2.y - v1.y) * t
        };
    }
};