import * as THREE from 'three';
import { Vehicle } from './vehicle.js';
import { keys } from './input.js';
import { Track } from './track.js';
import { Physics } from './physics.js';
import { HUD } from './hud.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue

// Renderer
const canvas = document.querySelector('canvas') || createCanvas();
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 5, 20);
camera.lookAt(0, 0, 0);

// Vehicle
const vehicle = new Vehicle(scene);

// Track
const track = new Track(scene);

// Physics
const physics = new Physics(scene);

// HUD
const hud = new HUD();

// Game state
let gameStartTime = Date.now();
let gameActive = true;
let lastCheckpointIndex = -1;
let currentCheckpointIndex = -1;
let lastCheckpointDisplayTime = 0;
let checkpointDisplayDuration = 1000; // 1 second
let raceFinished = false;

// Load best time from localStorage
let bestTime = Infinity;
const bestTimeData = localStorage.getItem('minivibes:bestTime');
if (bestTimeData) {
  try {
    const parsed = JSON.parse(bestTimeData);
    bestTime = parsed.time || Infinity;
  } catch (e) {
    console.error('Failed to load best time:', e);
  }
}

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(50, 50, 50);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.left = -100;
directionalLight.shadow.camera.right = 100;
directionalLight.shadow.camera.top = 100;
directionalLight.shadow.camera.bottom = -100;
directionalLight.shadow.camera.far = 200;
scene.add(directionalLight);

// Ground plane (50x50)
const groundGeometry = new THREE.PlaneGeometry(50, 50);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0xcccccc,
  metalness: 0.1,
  roughness: 0.8,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1;
ground.receiveShadow = true;
scene.add(ground);

// Debug grid
const gridHelper = new THREE.GridHelper(50, 10, 0x888888, 0xaaaaaa);
gridHelper.position.y = -0.9;
scene.add(gridHelper);

// Export for debugging
window.scene = scene;
window.camera = camera;
window.renderer = renderer;
window.vehicle = vehicle;
window.keys = keys;
window.track = track;
window.physics = physics;

// Game loop (60 FPS)
const clock = new THREE.Clock();
let lastFrameTime = 0;
const targetFrameTime = 1 / 60; // 60 FPS

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = clock.getDelta();
  lastFrameTime += deltaTime;

  // Only update at 60 FPS
  if (lastFrameTime >= targetFrameTime) {
    lastFrameTime = 0;

    // Update vehicle input
    vehicle.update(keys, targetFrameTime);

    // Apply physics (gravity, collisions, ramps)
    physics.update(vehicle, track, targetFrameTime);

    // Game logic: checkpoints, timer, finish
    if (gameActive) {
      updateGameState(vehicle, track);
    }

    // Update HUD display
    const currentTime = (Date.now() - gameStartTime) / 1000;
    hud.update(currentTime, currentCheckpointIndex, track.getCheckpoints().length, vehicle.speed, bestTime);

    // Camera follow with offset
    const cameraOffsetDistance = 15;
    const cameraOffsetHeight = 3;
    const lerpFactor = 0.08;

    const targetCameraX =
      vehicle.mesh.position.x - Math.sin(vehicle.rotationY) * cameraOffsetDistance;
    const targetCameraY = vehicle.mesh.position.y + cameraOffsetHeight;
    const targetCameraZ =
      vehicle.mesh.position.z - Math.cos(vehicle.rotationY) * cameraOffsetDistance;

    camera.position.x += (targetCameraX - camera.position.x) * lerpFactor;
    camera.position.y += (targetCameraY - camera.position.y) * lerpFactor;
    camera.position.z += (targetCameraZ - camera.position.z) * lerpFactor;

    camera.lookAt(vehicle.mesh.position);
  }

  renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start animation loop
animate();

// Game state update function
function updateGameState(vehicle, track) {
  const currentTime = (Date.now() - gameStartTime) / 1000;
  const vehiclePos = vehicle.mesh.position;
  const checkpoints = track.getCheckpoints();

  // Check checkpoint collisions
  for (let i = 0; i < checkpoints.length; i++) {
    const checkpoint = checkpoints[i];
    const distance = vehiclePos.distanceTo(checkpoint.position);

    if (distance < 6 && !checkpoint.triggered) {
      checkpoint.triggered = true;
      lastCheckpointIndex = i;
      currentCheckpointIndex = i;
      lastCheckpointDisplayTime = Date.now();

      // Update vehicle's last checkpoint position for respawn
      vehicle.lastCheckpointPosition.copy(checkpoint.position);
      vehicle.lastCheckpointPosition.y = 1; // Ground level

      console.log(
        `Checkpoint ${i + 1}/${checkpoints.length} - Time: ${currentTime.toFixed(3)}s`
      );
    }
  }

  // Check for finish (last checkpoint)
  if (checkpoints.length > 0) {
    const lastCheckpoint = checkpoints[checkpoints.length - 1];
    const distanceToFinish = vehiclePos.distanceTo(lastCheckpoint.position);

    if (distanceToFinish < 6 && lastCheckpointIndex === checkpoints.length - 1 && !raceFinished) {
      raceFinished = true;
      gameActive = false;

      const finalTime = currentTime;
      console.log(`RACE FINISHED! Time: ${finalTime.toFixed(3)}s`);

      // Check and save best time
      const bestTimeData = localStorage.getItem('minivibes:bestTime');
      let newBestTime = Infinity;

      if (bestTimeData) {
        try {
          const parsed = JSON.parse(bestTimeData);
          newBestTime = parsed.time || Infinity;
        } catch (e) {
          console.error('Failed to parse best time:', e);
        }
      }

      if (finalTime < newBestTime) {
        bestTime = finalTime;
        const savedData = {
          time: finalTime,
          timestamp: Date.now(),
        };
        localStorage.setItem('minivibes:bestTime', JSON.stringify(savedData));
        console.log(`NEW RECORD! Best time: ${finalTime.toFixed(3)}s`);
      } else {
        bestTime = newBestTime;
        console.log(`Best time: ${bestTime.toFixed(3)}s`);
      }

      // Show finish screen
      hud.showFinishScreen(finalTime, bestTime);
      console.log('Press SPACE to restart.');
    }
  }

  // Display current time in console every frame
  window.gameTime = currentTime.toFixed(3);
}

// Reset game function
function resetGame() {
  // Reset vehicle position and physics
  vehicle.mesh.position.set(0, 1.2, 15);
  vehicle.speed = 0;
  vehicle.verticalVelocity = 0;
  vehicle.rotationY = 0;
  vehicle.mesh.rotation.y = 0;
  vehicle.isOnGround = false;
  vehicle.lastCheckpointPosition = new THREE.Vector3(0, 1.2, 15);

  // Reset game state
  gameStartTime = Date.now();
  gameActive = true;
  raceFinished = false;
  lastCheckpointIndex = -1;
  currentCheckpointIndex = -1;

  // Reset all checkpoints
  const checkpoints = track.getCheckpoints();
  checkpoints.forEach((cp) => {
    cp.triggered = false;
  });

  // Hide finish screen
  hud.hideFinishScreen();

  console.log('Game reset! Ready to race.');
}

// Handle restart on SPACE
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && raceFinished) {
    e.preventDefault();
    resetGame();
  }
});

// Helper function to create canvas if it doesn't exist
function createCanvas() {
  const canvas = document.createElement('canvas');
  document.body.insertBefore(canvas, document.body.firstChild);
  return canvas;
}
