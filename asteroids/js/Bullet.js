import { Entity } from './Entity.js';
import { Vector } from './Vector.js';

export class Bullet extends Entity {
    constructor(x, y, angle) {
        super(x, y);
        this.vel = Vector.fromAngle(angle);
        this.vel.mult(10); // Bullet speed

        this.radius = 2;
        this.lifespan = 60; // Frames to live
    }

    update(width, height) {
        this.pos.add(this.vel);
        this.lifespan--;

        if (this.lifespan <= 0) {
            this.isDead = true;
        }

        this.checkEdges(width, height);
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
