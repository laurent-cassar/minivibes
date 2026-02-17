# COPILOT.md - Minivibes Trackmania Clone

## Project Overview
**Minivibes** is a Trackmania-inspired 3D racing game built with Three.js, Vite, and vanilla JavaScript. Single-day sprint to create a playable game with procedurally-generated track blocks, physics, timing system, and persistent high scores.

**Key Context**: Beginner-friendly Three.js project with arcade physics, modular track system, and checkpoint-based progression.

## Build, Test & Development Commands

### Setup
```bash
npm install          # Install Vite + Prettier
npm run dev          # Start dev server (localhost:5173, hot reload)
npm run build        # Create production bundle (./dist/)
npm run preview      # Preview production build locally
npx prettier . --write --check  # Format code
```

### Single Feature Testing
- **Physics only**: Open DevTools console, modify `src/physics.js` and check `vehicle.velocity` values
- **Track rendering**: Comment out checkpoints in `src/track.js` and inspect mesh hierarchy
- **Input system**: Open DevTools, watch `window.keys` object update in real-time
- **Storage**: Run `localStorage.getItem('minivibes:bestTime')` in console to verify persistence

## High-Level Architecture

### Core Game Loop (main.js)
```
requestAnimationFrame loop:
1. Read input (keyboard state)
2. Update physics (velocity, position, gravity)
3. Update vehicle position/rotation
4. Detect collisions & checkpoints
5. Update HUD (timer, checkpoint count)
6. Render scene & follow camera
```

### Physics System (physics.js)
- Gravity-based movement with friction
- Velocity clamping (0 → 41.67 m/s max)
- Raycast collision detection for pistes
- Checkpoint trigger volumes
- Fall detection (respawn if y < -50)

### Track Generation (track.js)
- Modular block system (10×8 units base)
- 6 block types: straight, turn, ramp-up, ramp-down, loop, jump
- Automatic block positioning (Z-axis sequencing)
- Checkpoint arches every 4 blocks (green, glowing)
- Cached mesh geometry for performance

### Vehicle Physics (vehicle.js)
- Position, rotation, velocity vectors
- Input-driven acceleration/deceleration
- Turn rotation with velocity damping
- Bounding box for collision testing

### Rendering (scene.js)
- Three.js scene with 60 FPS renderer
- Ambient light (0.6) + directional (0.8) for depth
- Dynamic camera follow with lerp smoothing (0.08 factor)
- Material system: StandardMaterial gray blocks, emissive green checkpoints

### UI System (hud.js)
- HTML overlay (canvas background, div foreground)
- Real-time timer display (XX.XXX seconds format)
- Checkpoint counter & best time
- Finish screen with restart prompt (SPACE key)
- localStorage persistence for best times

## Key Code Patterns

### 1. Input Handling (input.js)
```javascript
// Global state pattern - boolean array indexed by key
window.keys = {};

// Non-blocking event listeners
document.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});

// In game loop: check `keys['z']` for acceleration
```

### 2. Physics Accumulator Pattern (physics.js)
```javascript
// Per-frame calculations for 60 FPS:
const deltaTime = 1/60;  // Fixed timestep
velocity += acceleration * deltaTime;
velocity *= 0.95;        // Friction (5% loss per frame)
position += velocity * deltaTime;
```

### 3. Checkpoint Trigger (track.js)
```javascript
// Geometric intersection test, not boolean flag
// Reusable for multiple triggers on same track
if (distanceToCheckpoint < CHECKPOINT_RADIUS) {
  if (!currentCheckpoint.triggered) {
    recordCheckpoint();
  }
}
```

### 4. Camera Follow with Lerp (scene.js)
```javascript
// Smooth trailing without tweens
const targetPos = vehiclePos.add(new THREE.Vector3(0, 3, -15));
camera.position.lerp(targetPos, 0.08);
camera.lookAt(vehicle.position);
```

### 5. LocalStorage Schema
```javascript
// Key: 'minivibes:bestTime'
// Value: { time: 123.456, timestamp: 1708065000000 }
localStorage.setItem('minivibes:bestTime', JSON.stringify(record));
const record = JSON.parse(localStorage.getItem('minivibes:bestTime'));
```

## Conventions & Critical Details

### Coordinate System
- **X**: Left-right (vehicle local)
- **Y**: Up-down (gravity axis, positive = up)
- **Z**: Depth (track progression, forward = positive Z)
- **Units**: 1 unit ≈ 1 meter in-game
- **Rotation**: Euler angles, Y-axis primary (vehicle heading)

### Velocity & Speed
- **Max speed**: 41.67 m/s (150 km/h arcade)
- **Acceleration**: 13.9 m/s² (0→max in 3 sec)
- **Conversion**: 1 m/s = 3.6 km/h
- **Stored as**: THREE.Vector3 (x, y, z components)

### Block Layout
- **Length**: 10 units (Z-axis progression)
- **Width**: 8 units (X-axis playable area)
- **Safety margin**: 1 unit on each side (9 unit total width)
- **Checkpoint trigger**: Centered block, radius 6 units

### Timing & Persistence
- **Timer format**: "XX.XXX" (hundredths + thousandths, 3 decimals)
- **Storage key**: 'minivibes:bestTime' (namespace with colon)
- **Comparison**: Numeric, not string-based
- **Respawn**: At last checkpoint or start if none triggered

### Debug Utilities
```javascript
// Always available in console:
window.vehicle    // Position, rotation, velocity
window.track      // All blocks and checkpoints
window.scene      // Three.js scene graph
window.camera     // Camera state for tweaking follow

// Useful DevTools Console commands:
performance.measure('frame');  // FPS monitoring
camera.position.set(0, 10, 20);  // Manual camera repositioning
vehicle.position.y = 0;  // Reset to ground
localStorage.clear();  // Wipe stored times
```

## Common Pitfalls

| Issue | Solution |
|-------|----------|
| Camera lags behind vehicle | Increase lerp factor (0.08 → 0.12) |
| Vehicle too fast/slow | Adjust `acceleration` or `maxSpeed` in vehicle.js |
| Gravity inverted | Check Y-axis sign in physics update |
| Checkpoints not triggering | Verify Z-position of checkpoint vs vehicle |
| Physics feels floaty | Increase friction coefficient (0.95 → 0.90) |
| Three.js objects not visible | Check material color and light intensity |

## File Dependencies (Import Order)

```
main.js
  ├─ scene.js
  │  └─ three.min.js
  ├─ track.js (depends on scene.js for THREE reference)
  ├─ vehicle.js
  ├─ physics.js
  ├─ hud.js (DOM manipulation)
  └─ input.js (global event listeners)
```

## Performance Targets

- **Frame rate**: 60 FPS constant
- **Draw calls**: <50 (batch blocks when possible)
- **Memory**: <100 MB (WebGL texture + geometry cache)
- **Storage**: <1 KB for best time record
- **Bundle size**: <800 KB (Three.js CDN + game code minified)

## Next Developer Handoff

If continuing development:
1. Check `SPEC.md` for complete game design (physics values, block types)
2. Review `window.vehicle` and `window.track` objects in console for debugging
3. All state lives in memory; no database queries exist
4. Add new block types by extending `Track.createBlock()` method
5. Physics tuning: Modify constants in `src/physics.js` and monitor in-game behavior
