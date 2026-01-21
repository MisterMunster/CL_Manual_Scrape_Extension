import { Ship } from './Ship.js';
import { Asteroid } from './Asteroid.js';
import { InputHandler } from './InputHandler.js';
import { Particle } from './Particle.js';
import { Sound } from './Sound.js';

export class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.input = new InputHandler();

        this.sound = null; // Initialize lazily to prevent constructor errors

        // Game State
        this.state = 'START'; // START, PLAYING, GAME_OVER, GAME_WIN
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('asteroids_high_score')) || 0;
        this.lives = 3;
        this.level = 1;

        // Entities
        this.ship = null;
        this.asteroids = [];
        this.bullets = [];
        this.particles = [];

        // DOM Elements
        this.scoreEl = document.getElementById('score-value');
        this.highScoreEl = document.getElementById('high-score-value');
        this.livesEl = document.getElementById('lives');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.finalScoreEl = document.getElementById('final-score');

        // Win Screen elements
        this.winScreen = document.getElementById('win-screen');
        this.winScoreEl = document.getElementById('win-score');

        // Handling Resizing
        window.addEventListener('resize', () => this.resize());
        this.resize();

        // Start Loop
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);

        // Listen for start
        const startAction = () => {
            this.canvas.focus();
            if (this.state === 'START' || this.state === 'GAME_OVER' || this.state === 'GAME_WIN') {
                this.initAudio();
                this.startGame();
            }
        };

        this.input.onKey('Space', startAction);
        this.input.onKey(' ', startAction); // Fallback

        // Add Click listener (AudioContext context often requires this)
        this.canvas.addEventListener('click', () => {
            startAction();
            this.canvas.focus();
        });
    }

    initAudio() {
        if (!this.sound) {
            try {
                this.sound = new Sound();
            } catch (e) {
                console.error('Audio init failed:', e);
            }
        }
        if (this.sound && this.sound.ctx.state === 'suspended') {
            this.sound.ctx.resume();
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    startGame() {
        this.state = 'PLAYING';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.asteroids = [];
        this.bullets = [];
        this.particles = [];
        this.ship = new Ship(this.width / 2, this.height / 2);
        this.ship.setInvulnerable(3000); // 3 seconds of safety

        this.updateUI();
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.winScreen.classList.add('hidden');

        this.spawnAsteroids();
    }

    spawnAsteroids() {
        // Clear existing asteroids or just add more? Classic clears and respawns.
        // Let's spawn near the edges to avoid cheap deaths
        // Level progression:
        // Level 1: 4 asteroids
        // Level 20: More asteroids
        const baseCount = 3;
        const count = baseCount + this.level;

        // Speed multiplier: 1.0 at lvl 1 -> 3.85 at lvl 20
        // (starts with lower base speeds, so we need higher multiplier to catch up)
        const speedMultiplier = 1 + (this.level - 1) * 0.15;

        for (let i = 0; i < count; i++) {
            let x, y;
            // Pick a random edge
            if (Math.random() < 0.5) {
                x = Math.random() < 0.5 ? 0 : this.width;
                y = Math.random() * this.height;
            } else {
                x = Math.random() * this.width;
                y = Math.random() < 0.5 ? 0 : this.height;
            }
            this.asteroids.push(new Asteroid(x, y, 3, speedMultiplier));
        }
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // 1. Update Ship
        if (this.ship && !this.ship.isDead) {
            const newBullet = this.ship.update(this.width, this.height, this.input);
            if (newBullet) {
                this.bullets.push(newBullet);
                if (this.sound) this.sound.playShoot();
            }
        }

        // 2. Update Bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            this.bullets[i].update(this.width, this.height);
            if (this.bullets[i].isDead) {
                this.bullets.splice(i, 1);
            }
        }

        // 3. Update Asteroids
        for (const ast of this.asteroids) {
            ast.update(this.width, this.height);
        }

        // 4. Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].isDead) {
                this.particles.splice(i, 1);
            }
        }

        // 5. Collisions
        this.checkCollisions();

        // 6. Level Progression
        if (this.asteroids.length === 0) {
            if (this.level >= 20) {
                this.gameWin();
            } else {
                this.level++;
                this.spawnAsteroids();
            }
        }
    }

    checkCollisions() {
        // Bullet vs Asteroid
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            let bulletHit = false;
            for (let j = this.asteroids.length - 1; j >= 0; j--) {
                if (this.bullets[i].collidesWith(this.asteroids[j])) {
                    // Hit!
                    this.createExplosion(this.asteroids[j].pos, this.asteroids[j].size * 5);
                    if (this.sound) this.sound.playExplosion();
                    const newAsteroids = this.asteroids[j].breakApart();
                    this.asteroids.splice(j, 1, ...newAsteroids);

                    const oldScoreGroup = Math.floor(this.score / 10000);
                    this.score += 100;
                    const newScoreGroup = Math.floor(this.score / 10000);

                    if (newScoreGroup > oldScoreGroup) {
                        this.lives++;
                        // Optional: Play extra life sound
                        if (this.sound) this.sound.playShoot(); // Reuse shoot sound or add new one
                    }

                    this.updateUI();

                    bulletHit = true;
                    break;
                }
            }
            if (bulletHit) {
                this.bullets.splice(i, 1);
            }
        }

        // Ship vs Asteroid
        if (this.ship && !this.ship.isDead) {
            for (const ast of this.asteroids) {
                if (this.ship.collidesWith(ast)) {
                    if (this.ship.invulnerable) continue;
                    this.killShip();
                    break;
                }
            }
        }
    }

    createExplosion(pos, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(pos.x, pos.y));
        }
    }

    killShip() {
        this.createExplosion(this.ship.pos, 20);
        if (this.sound) this.sound.playExplosion();
        this.ship.isDead = true;
        this.lives--;
        this.updateUI();

        if (this.lives > 0) {
            // Respawn after delay
            setTimeout(() => {
                if (this.state === 'PLAYING') {
                    this.ship = new Ship(this.width / 2, this.height / 2);
                    this.ship.setInvulnerable(3000);
                    // Safe entry? Maybe invulnerability later.
                }
            }, 2000);
        } else {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = 'GAME_OVER';
        this.finalScoreEl.textContent = this.score;

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('asteroids_high_score', this.highScore);
            this.updateUI();
        }

        this.gameOverScreen.classList.remove('hidden');
    }

    gameWin() {
        this.state = 'GAME_WIN';
        this.winScoreEl.textContent = this.score;
        this.ship.isDead = true; // Stop rendering/movement

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('asteroids_high_score', this.highScore);
            this.updateUI();
        }

        this.winScreen.classList.remove('hidden');
    }

    updateUI() {
        this.scoreEl.innerText = this.score.toString().padStart(5, '0');
        this.highScoreEl.innerText = this.highScore.toString().padStart(5, '0');
        this.livesEl.innerText = `LIVES: ${this.lives}`;
    }

    draw() {
        // Clear background
        this.ctx.fillStyle = '#050510';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Render Entities
        this.asteroids.forEach(a => a.render(this.ctx));
        this.bullets.forEach(b => b.render(this.ctx));
        this.particles.forEach(p => p.render(this.ctx));

        if (this.state === 'PLAYING' && this.ship && !this.ship.isDead) {
            this.ship.render(this.ctx);
        }
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(this.loop);
    }
}
