import { Entity } from './Entity.js';
import { Vector } from './Vector.js';

export class Particle extends Entity {
    constructor(x, y) {
        super(x, y);
        this.vel = Vector.fromAngle(Math.random() * Math.PI * 2);
        this.vel.mult(Math.random() * 3);
        this.alpha = 1;
        this.radius = Math.random() * 2 + 1;
    }

    update() {
        this.pos.add(this.vel);
        this.alpha -= 0.02;
        if (this.alpha <= 0) {
            this.isDead = true;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.pos.x, this.pos.y);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
