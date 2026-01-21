import { Entity } from './Entity.js';
import { Vector } from './Vector.js';
import { Bullet } from './Bullet.js';

export class Ship extends Entity {
    constructor(x, y) {
        super(x, y);
        this.radius = 15;
        this.rotation = -Math.PI / 2; // Point up
        this.rotationSpeed = 0.1;
        this.isThrusting = false;
        this.friction = 0.99;
        this.canShoot = true;
        this.shootCooldown = 15;
        this.currentCooldown = 0;

        // Invulnerability
        this.invulnerable = false;
        this.invulnerableTimer = 0;
    }

    setInvulnerable(duration) {
        this.invulnerable = true;
        this.invulnerableTimer = duration;
    }

    update(width, height, input) {
        // Rotation
        if (input.isDown('ArrowLeft') || input.isDown('KeyA') || input.isDown('a')) {
            this.rotation -= this.rotationSpeed;
        }
        if (input.isDown('ArrowRight') || input.isDown('KeyD') || input.isDown('d')) {
            this.rotation += this.rotationSpeed;
        }

        // Thrust
        this.isThrusting = input.isDown('ArrowUp') || input.isDown('KeyW') || input.isDown('w');
        if (this.isThrusting) {
            const force = Vector.fromAngle(this.rotation);
            force.mult(0.1);
            this.applyForce(force);
        }

        // Friction
        this.vel.mult(this.friction);

        // Physics Update
        super.update(width, height);

        // Invulnerability Timer
        if (this.invulnerable) {
            this.invulnerableTimer -= 16; // Approx 60fps
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Shooting
        if (this.currentCooldown > 0) this.currentCooldown--;

        if ((input.isDown('Space') || input.isDown(' ')) && this.currentCooldown <= 0) {
            return this.shoot();
        }

        return null;
    }

    shoot() {
        this.currentCooldown = this.shootCooldown;
        // Spawn bullet at tip of ship
        const tip = Vector.fromAngle(this.rotation);
        tip.mult(this.radius);
        tip.add(this.pos);

        return new Bullet(tip.x, tip.y, this.rotation);
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(this.rotation);

        // Blink if invulnerable
        if (this.invulnerable) {
            // Blink every 200ms
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                ctx.globalAlpha = 0.5;
            }
        }

        ctx.strokeStyle = '#0ff'; // Cyan Ship
        ctx.shadowColor = '#0ff';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 1.5;

        // Draw Ship Body (Triangle)
        ctx.beginPath();
        ctx.moveTo(this.radius, 0);                 // Nose
        ctx.lineTo(-this.radius, -this.radius / 1.5); // Bottom Left
        ctx.lineTo(-this.radius * 0.5, 0);           // Indent
        ctx.lineTo(-this.radius, this.radius / 1.5);  // Bottom Right
        ctx.closePath();
        ctx.stroke();

        // Thruster flame
        if (this.isThrusting) {
            ctx.strokeStyle = '#f0f';
            ctx.beginPath();
            ctx.moveTo(-this.radius * 0.5, 0);
            ctx.lineTo(-this.radius * 1.5, 0);
            ctx.stroke();
        }

        ctx.restore();
        // Reset alpha
        ctx.globalAlpha = 1.0;
    }
}
