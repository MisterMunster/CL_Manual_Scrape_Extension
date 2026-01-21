# Asteroids Desktop Game

A retro-style Asteroids arcade game built with JavaScript and Electron.

## Prerequisites

- **Node.js**: This game requires Node.js to be installed on your computer. You can download it from [nodejs.org](https://nodejs.org/).

## Helper Script (Windows)

For an easy one-click start on Windows:
1. Double-click `start_game.bat`.
   - This script automatically installs dependencies (if missing) and launches the game.

## Manual Installation & Usage

1. **Install Dependencies**:
   Open a terminal in this directory and run:
   ```bash
   npm install
   ```

2. **Start the Game**:
   ```bash
   npm start
   ```

## how to Play

- **Move**: Arrow Keys or WASD (rotate left/right, thrust up).
- **Shoot**: Spacebar.
- **Goal**: Destroy all asteroids to advance to the next level. Avoid colliding with asteroids!

## Code Structure

- **`main.js`**: Electron main process entry point. Handles window creation and lifecycle.
- **`index.html`**: The game window layout.
- **`js/`**:
  - **`Game.js`**: Main game loop, state management, and entity orchestration.
  - **`Ship.js`**: Player ship logic, movement physics, and rendering.
  - **`Asteroid.js`**: Logic for asteroids, including splitting mechanics.
  - **`InputHandler.js`**: Manages keyboard inputs.
  - **`Entity.js`**: Base class for all game objects.
