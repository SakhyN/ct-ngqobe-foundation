// js/particles.js
class MusicParticle {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.reset();
    }
    
    reset() {
        this.x = Math.random() * this.canvas.width;
        this.y = this.canvas.height + 20;
        this.size = Math.random() * 5 + 2;
        this.speedY = Math.random() * -3 - 1;
        this.speedX = Math.random() * 2 - 1;
        this.color = `hsl(${Math.random() * 60 + 30}, 70%, 60%)`;
        this.note = ['♪', '♩', '♫', '♬', '♭', '♯'][Math.floor(Math.random() * 6)];
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.y < -20) {
            this.reset();
        }
    }
    
    draw() {
        this.ctx.font = `${this.size * 3}px Arial`;
        this.ctx.fillStyle = this.color;
        this.ctx.fillText(this.note, this.x, this.y);
    }
}

class MusicParticleSystem {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '-1';
        document.body.appendChild(this.canvas);
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
        this.init();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    init() {
        for (let i = 0; i < 50; i++) {
            this.particles.push(new MusicParticle(this.canvas, this.ctx));
        }
        this.animate();
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize particle system when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MusicParticleSystem();
});
