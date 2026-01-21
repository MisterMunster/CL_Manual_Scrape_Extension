import { Entity } from './Entity.js';
import { Vector } from './Vector.js';

export class Asteroid extends Entity {
    constructor(x, y, size = 3, speedMultiplier = 1) { // size: 3 (Large), 2 (Medium), 1 (Small)
        super(x, y);
        this.size = size;
        this.speedMultiplier = speedMultiplier;

        // Customize properties based on size
        if (this.size === 3) {
            this.radius = 40;
            this.vel = Vector.fromAngle(Math.random() * Math.PI * 2).mult(0.8 * this.speedMultiplier);
        } else if (this.size === 2) {
            this.radius = 25;
            this.vel = Vector.fromAngle(Math.random() * Math.PI * 2).mult(1.5 * this.speedMultiplier);
        } else {
            this.radius = 15;
            this.vel = Vector.fromAngle(Math.random() * Math.PI * 2).mult(2.0 * this.speedMultiplier);
        }

        this.totalPoints = Math.floor(Math.random() * 5 + 7);
        this.offsets = [];
        for (let i = 0; i < this.totalPoints; i++) {
            this.offsets.push(Math.random() * 0.4 + 0.8); // Variance in radius 0.8 to 1.2
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.strokeStyle = '#f0f';
        ctx.shadowColor = '#f0f';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        for (let i = 0; i < this.totalPoints; i++) {
            const angle = (Math.PI * 2 / this.totalPoints) * i;
            const r = this.radius * this.offsets[i];
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
    }

    breakApart() {
        if (this.size === 1) return []; // Smallest just vanish

        const newSize = this.size - 1;
        const count = 2; // Split into 2
        const children = [];
        for (let i = 0; i < count; i++) {
            children.push(new Asteroid(this.pos.x, this.pos.y, newSize, this.speedMultiplier));
        }
        return children;
    }
}
