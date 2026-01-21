export class InputHandler {
    constructor() {
        this.keys = {};

        // Key Mapping
        // 37: Left, 39: Right, 38: Up, 40: Down
        // 65: A, 68: D, 87: W, 83: S
        // 32: Space

        // Listen on document to catch everything bubbling up
        document.addEventListener('keydown', (e) => {
            console.log('Key Down:', e.code, e.key);
            this.keys[e.code] = true;
            this.keys[e.key] = true;

            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) ||
                ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            this.keys[e.key] = false;
        });
    }

    isDown(code) {
        return !!this.keys[code];
    }

    onKey(code, callback) {
        document.addEventListener('keydown', (e) => {
            if (e.code === code || e.key === code) {
                callback();
            }
        });
    }
}
