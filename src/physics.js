import * as THREE from 'three';

export class Physics {
  constructor(scene) {
    this.scene = scene;
    this.gravity = 29.4; // 9.8 * 3 for arcade gameplay
    this.raycaster = new THREE.Raycaster();
    this.downDirection = new THREE.Vector3(0, -1, 0);
    this.forwardRayDistance = 2;
    this.fallDeathThreshold = -20;
  }

  update(vehicle, track, deltaTime) {
    // Apply gravity
    vehicle.verticalVelocity -= this.gravity * deltaTime;

    // Update vertical position
    vehicle.mesh.position.y += vehicle.verticalVelocity * deltaTime;

    // Detect ground / track collision
    this.checkGroundCollision(vehicle, track);

    // Check for upcoming blocks and climbing capability
    this.checkForwardClimbing(vehicle, track);

    // Check for fall death
    if (vehicle.mesh.position.y < this.fallDeathThreshold) {
      this.respawnAtCheckpoint(vehicle);
    }

    // Check forward collision
    this.checkForwardCollision(vehicle);
  }

  checkGroundCollision(vehicle, track) {
    // Raycast downward from vehicle center with 10 unit range
    const rayOrigin = vehicle.mesh.position.clone();
    this.raycaster.set(rayOrigin, this.downDirection);

    // Get all track blocks
    const blockMeshes = track.getBlocks().map((b) => b.mesh);

    // Also include ground plane
    const groundPlane = this.scene.children.find(
      (child) =>
        child.geometry instanceof THREE.PlaneGeometry &&
        child !== vehicle.mesh
    );

    const allColliders = [...blockMeshes];
    if (groundPlane) {
      allColliders.push(groundPlane);
    }

    // Cast ray to find closest object below (10 unit range)
    const intersects = this.raycaster.intersectObjects(allColliders);

    if (intersects.length > 0) {
      const hitObject = intersects[0];
      let topY = 0;

      // Calculate top surface Y position
      if (hitObject.object.geometry instanceof THREE.BoxGeometry) {
        const blockHeight = hitObject.object.geometry.parameters.height || 0.5;
        topY = hitObject.object.position.y + blockHeight * 0.5;
      } else if (hitObject.object.geometry instanceof THREE.PlaneGeometry) {
        // Ground plane is at y = -1
        topY = -1;
      }

      const vehicleHalfHeight = 0.5; // Half of vehicle height
      const distanceToGround = vehicle.mesh.position.y - vehicleHalfHeight - topY;

      // If vehicle is above ground and falling, place it on top
      if (distanceToGround > -0.1 && distanceToGround < 10 && vehicle.verticalVelocity <= 0) {
        vehicle.mesh.position.y = topY + vehicleHalfHeight;
        vehicle.verticalVelocity = 0;
        vehicle.isOnGround = true; // Vehicle is now grounded

        // Apply ramp physics if on a track block
        if (hitObject.object.geometry instanceof THREE.BoxGeometry) {
          this.applyRampPhysics(vehicle, hitObject);
        }
        return;
      }
    }

    // No ground found within range - vehicle is falling
    vehicle.isOnGround = false;
  }

  checkForwardClimbing(vehicle, track) {
    // If not moving forward, skip
    if (Math.abs(vehicle.speed) < 0.1) {
      return;
    }

    // Get forward direction
    const forwardDirection = new THREE.Vector3(
      Math.sin(vehicle.rotationY),
      0,
      Math.cos(vehicle.rotationY)
    );

    // Raycast forward and slightly down to detect upcoming blocks
    const rayOrigin = vehicle.mesh.position.clone();
    rayOrigin.y -= 0.2; // Cast slightly below vehicle center

    this.raycaster.set(rayOrigin, forwardDirection);

    const blockMeshes = this.scene.children
      .filter(
        (child) =>
          child.geometry &&
          child.geometry instanceof THREE.BoxGeometry &&
          child !== vehicle.mesh
      )
      .slice(0, 10); // Check nearby blocks

    const intersects = this.raycaster.intersectObjects(blockMeshes);

    if (intersects.length > 0 && intersects[0].distance < 3) {
      const hitObject = intersects[0];
      const blockHeight = hitObject.object.geometry.parameters.height || 0.5;
      const blockTopY = hitObject.object.position.y + blockHeight * 0.5;
      const heightDifference = blockTopY - vehicle.mesh.position.y;

      // If block is less than 2 units higher, climb gradually
      if (heightDifference > 0 && heightDifference < 2) {
        // Climb: assist vertical movement
        vehicle.mesh.position.y += 0.2;
      } else if (heightDifference >= 2) {
        // Block too high (wall) - stop
        vehicle.speed = 0;
      }
    }
  }

  applyRampPhysics(vehicle, hitBlock) {
    const blockData = this.findBlockData(hitBlock.object);

    if (blockData && blockData.isRamp) {
      const rampAngle = blockData.rampAngle;

      // Reduce max speed on uphill
      if (rampAngle > 0.1) {
        // Uphill: reduce speed by 30%
        vehicle.maxSpeed = 41.67 * 0.7;
      } else if (rampAngle < -0.1) {
        // Downhill: boost speed slightly
        vehicle.maxSpeed = 41.67 * 1.1;
      } else {
        // Flat: normal speed
        vehicle.maxSpeed = 41.67;
      }
    }
  }

  checkForwardCollision(vehicle) {
    // Get forward direction from vehicle rotation
    const forwardDirection = new THREE.Vector3(
      Math.sin(vehicle.rotationY),
      0,
      Math.cos(vehicle.rotationY)
    );

    // Raycast forward
    const rayOrigin = vehicle.mesh.position.clone();
    this.raycaster.set(rayOrigin, forwardDirection);

    const blockMeshes = this.scene.children
      .filter(
        (child) =>
          child.geometry &&
          child.geometry instanceof THREE.BoxGeometry &&
          child !== vehicle.mesh
      )
      .slice(0, 5); // Check only nearby objects

    const intersects = this.raycaster.intersectObjects(blockMeshes);

    // If obstacle within collision distance
    if (intersects.length > 0 && intersects[0].distance < this.forwardRayDistance) {
      // Bounce back
      vehicle.speed *= -0.3;
    }
  }

  findBlockData(mesh) {
    // Find corresponding block data from track
    // This is a simple search - could be optimized with a map
    for (const child of this.scene.children) {
      if (
        child.userData &&
        child.userData.blockData &&
        child.userData.blockData.mesh === mesh
      ) {
        return child.userData.blockData;
      }
    }
    return null;
  }

  respawnAtCheckpoint(vehicle) {
    // Respawn at last checkpoint or starting position
    vehicle.mesh.position.copy(vehicle.lastCheckpointPosition);
    vehicle.verticalVelocity = 0;
    vehicle.speed = 0;
  }
}
