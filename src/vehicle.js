import * as THREE from 'three';

export class Vehicle {
  constructor(scene) {
    // Validate scene
    if (!scene) throw new Error('Scene is required for Vehicle');

    this.scene = scene;

    // Create a group to hold all vehicle parts
    this.mesh = new THREE.Group();
    this.mesh.position.set(0, 1.2, 15);
    this.mesh.scale.set(1.5, 1.5, 1.5); // Scale up vehicle
    this.mesh.rotation.order = 'YXZ';

    // Main body - bright red
    const bodyGeometry = new THREE.BoxGeometry(2.2, 0.5, 4.5);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xff2200 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.4;
    body.castShadow = true;
    body.receiveShadow = true;
    this.mesh.add(body);

    // Cockpit - darker red
    const cockpitGeometry = new THREE.BoxGeometry(1.2, 0.5, 1.8);
    const cockpitMaterial = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
    const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
    cockpit.position.y = 0.9;
    cockpit.position.z = 0.2;
    cockpit.castShadow = true;
    cockpit.receiveShadow = true;
    this.mesh.add(cockpit);

    // Windshield - light blue
    const windshieldGeometry = new THREE.BoxGeometry(1.1, 0.35, 0.1);
    const windshieldMaterial = new THREE.MeshStandardMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: 0.7,
    });
    const windshield = new THREE.Mesh(windshieldGeometry, windshieldMaterial);
    windshield.position.y = 1.05;
    windshield.position.z = 1.0;
    windshield.rotation.x = -0.3;
    windshield.castShadow = true;
    windshield.receiveShadow = true;
    this.mesh.add(windshield);

    // Front wing - dark gray
    const frontWingGeometry = new THREE.BoxGeometry(2.8, 0.08, 0.6);
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const frontWing = new THREE.Mesh(frontWingGeometry, darkMaterial);
    frontWing.position.y = 0.25;
    frontWing.position.z = 2.1;
    frontWing.castShadow = true;
    frontWing.receiveShadow = true;
    this.mesh.add(frontWing);

    // Rear wing
    const rearWingGeometry = new THREE.BoxGeometry(2.6, 0.6, 0.1);
    const rearWing = new THREE.Mesh(rearWingGeometry, darkMaterial);
    rearWing.position.y = 0.9;
    rearWing.position.z = -2.1;
    rearWing.castShadow = true;
    rearWing.receiveShadow = true;
    this.mesh.add(rearWing);

    // Rear wing support left
    const supportGeometry = new THREE.BoxGeometry(0.08, 0.5, 0.1);
    const supportLeft = new THREE.Mesh(supportGeometry, darkMaterial);
    supportLeft.position.set(-1.1, 0.65, -2.1);
    supportLeft.castShadow = true;
    this.mesh.add(supportLeft);

    // Rear wing support right
    const supportRight = new THREE.Mesh(supportGeometry, darkMaterial);
    supportRight.position.set(1.1, 0.65, -2.1);
    supportRight.castShadow = true;
    this.mesh.add(supportRight);

    // Front lights (headlights) - yellow spheres
    const headlightGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const headlightMaterial = new THREE.MeshStandardMaterial({ color: 0xffffaa, emissive: 0xffffaa, emissiveIntensity: 0.8 });
    
    const headlightLeft = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightLeft.position.set(-0.7, 0.5, 2.3);
    headlightLeft.castShadow = true;
    this.mesh.add(headlightLeft);

    const headlightRight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightRight.position.set(0.7, 0.5, 2.3);
    headlightRight.castShadow = true;
    this.mesh.add(headlightRight);

    // Attach point lights to headlights for illumination
    const headlightLight1 = new THREE.PointLight(0xffffaa, 0.5, 5);
    headlightLight1.position.set(-0.7, 0.5, 2.3);
    this.scene.add(headlightLight1);

    const headlightLight2 = new THREE.PointLight(0xffffaa, 0.5, 5);
    headlightLight2.position.set(0.7, 0.5, 2.3);
    this.scene.add(headlightLight2);

    // Rear lights (tail lights) - red boxes
    const taillightGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.05);
    const taillightMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xff0000, 
      emissive: 0xff0000, 
      emissiveIntensity: 0.6 
    });

    const taillightLeft = new THREE.Mesh(taillightGeometry, taillightMaterial);
    taillightLeft.position.set(-0.7, 0.5, -2.3);
    taillightLeft.castShadow = true;
    this.mesh.add(taillightLeft);

    const taillightRight = new THREE.Mesh(taillightGeometry, taillightMaterial);
    taillightRight.position.set(0.7, 0.5, -2.3);
    taillightRight.castShadow = true;
    this.mesh.add(taillightRight);

    // Tire material - dark
    const tireMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
    // Rim material - light gray
    const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });

    // Wheel geometry
    const tireGeometry = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16);
    const rimGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16);

    // Wheel positions: front-left, front-right, rear-left, rear-right
    const wheelPositions = [
      [-1.2, 0.38, 1.5],
      [1.2, 0.38, 1.5],
      [-1.2, 0.38, -1.5],
      [1.2, 0.38, -1.5],
    ];

    this.wheels = [];

    wheelPositions.forEach((pos) => {
      // Tire
      const tire = new THREE.Mesh(tireGeometry, tireMaterial);
      tire.position.set(pos[0], pos[1], pos[2]);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      tire.receiveShadow = true;
      this.mesh.add(tire);

      // Rim
      const rim = new THREE.Mesh(rimGeometry, rimMaterial);
      rim.position.set(pos[0], pos[1], pos[2]);
      rim.rotation.z = Math.PI / 2;
      rim.castShadow = true;
      this.mesh.add(rim);

      this.wheels.push(tire);
    });

    // Number "07" on roof using canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 150px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('07', 128, 128);

    const texture = new THREE.CanvasTexture(canvas);
    const numberMaterial = new THREE.MeshStandardMaterial({ map: texture });
    const numberGeometry = new THREE.BoxGeometry(0.8, 0.01, 1.2);
    const number = new THREE.Mesh(numberGeometry, numberMaterial);
    number.position.y = 0.95;
    number.position.z = 0.1;
    this.mesh.add(number);

    // Add group to scene
    this.scene.add(this.mesh);

    // Physics properties
    this.speed = 0;
    this.verticalVelocity = 0;
    this.rotationY = 0;
    this.maxSpeed = 41.67; // 150 km/h
    this.acceleration = 13.9; // m/s²
    this.turnSpeed = 3; // rad/s
    this.friction = 0.95;
    this.isOnGround = false; // Track if vehicle is grounded

    // Checkpoint tracking
    this.lastCheckpointPosition = new THREE.Vector3(0, 1.2, 15);
  }

  update(keys, deltaTime) {
    // Jump mechanic - only when on ground
    if ((keys[' '] || keys['space']) && this.isOnGround && Math.abs(this.verticalVelocity) < 0.1) {
      this.verticalVelocity = 15; // Upward impulse (positive because position.y increases upward)
      this.isOnGround = false;
      console.log('Jump! verticalVelocity set to:', this.verticalVelocity);
    }

    // Debug: log vertical velocity every frame
    console.log('verticalVelocity:', this.verticalVelocity.toFixed(2), 'isOnGround:', this.isOnGround);

    // Acceleration
    if (keys['z'] || keys['arrowup']) {
      this.speed = Math.min(this.speed + this.acceleration * deltaTime, this.maxSpeed);
    }
    // Braking/reversing
    else if (keys['s'] || keys['arrowdown']) {
      this.speed = Math.max(this.speed - this.acceleration * deltaTime, -this.maxSpeed * 0.5);
    }
    // Friction when no input
    else {
      this.speed *= this.friction;
    }

    // Rotation
    if (keys['q'] || keys['arrowleft']) {
      this.rotationY += this.turnSpeed * deltaTime;
    }
    if (keys['d'] || keys['arrowright']) {
      this.rotationY -= this.turnSpeed * deltaTime;
    }

    // Update rotation
    this.mesh.rotation.y = this.rotationY;

    // Movement based on direction
    const moveX = Math.sin(this.rotationY) * this.speed * deltaTime;
    const moveZ = Math.cos(this.rotationY) * this.speed * deltaTime;

    this.mesh.position.x += moveX;
    this.mesh.position.z += moveZ;

    // Rotate wheels based on speed
    const wheelRotationSpeed = Math.abs(this.speed) * deltaTime * 2; // faster rotation
    this.wheels.forEach((wheel) => {
      wheel.rotation.x += wheelRotationSpeed;
    });
  }

  getPosition() {
    return this.mesh.position.clone();
  }

  setPosition(x, y, z) {
    this.mesh.position.set(x, y, z);
  }
}
