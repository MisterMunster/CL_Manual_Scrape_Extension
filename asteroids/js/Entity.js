import { Vector } from './Vector.js';

export class Entity {
    constructor(x, y) {
        this.pos = new Vector(x, y);
        this.vel = new Vector(0, 0);
        this.acc = new Vector(0, 0);
        this.radius = 10;
        this.rotation = 0;
        this.isDead = false;
        this.color = '#fff'; // Default glow color
    }

    update(canvasWidth, canvasHeight) {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        this.acc.mult(0); // Reset acceleration each frame

        this.checkEdges(canvasWidth, canvasHeight);
    }

    applyForce(force) {
        this.acc.add(force);
    }

    checkEdges(width, height) {
        if (this.pos.x > width + this.radius) {
            this.pos.x = -this.radius;
        } else if (this.pos.x < -this.radius) {
            this.pos.x = width + this.radius;
        }

        if (this.pos.y > height + this.radius) {
            this.pos.y = -this.radius;
        } else if (this.pos.y < -this.radius) {
            this.pos.y = height + this.radius;
        }
    }

    render(ctx) {
        // Override in subclasses
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(this.rotation);

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color || '#fff'; // Allow custom colors
        ctx.beginPath();
        // Draw shape
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0; // Reset for performance or other elements

        ctx.restore();
    }

    collidesWith(other) {
        const d = this.pos.dist(other.pos);
        return d < this.radius + other.radius;
    }
}
