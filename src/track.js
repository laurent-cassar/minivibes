import * as THREE from 'three';

export class Track {
  constructor(scene) {
    this.scene = scene;
    this.blocks = [];
    this.checkpoints = [];
    this.blockLength = 10;
    this.blockWidth = 10; // Changed from 8 to 10
    this.blockHeight = 1;

    // Material for track blocks (gray)
    this.blockMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888,
      metalness: 0.3,
      roughness: 0.7,
    });

    // Material for finish line (red)
    this.finishMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      metalness: 0.2,
      roughness: 0.6,
    });

    // Generate track
    this.generateTrack();
  }

  generateTrack() {
    // Simple practicable circuit
    let blockIndex = 0;

    // Bloc 0: Start (0, 0, 0)
    this.addBlock(0, 0, 0, 0, blockIndex++, this.blockMaterial);

    // Blocs 1-4: Straight line toward negative Z
    for (let i = 0; i < 4; i++) {
      this.addBlock(0, 0, -(blockIndex) * this.blockLength, 0, blockIndex++, this.blockMaterial);
    }

    // Bloc 5: Uphill ramp (15 degrees)
    const rampAngleUp = Math.PI / 12; // 15 degrees
    const rampHeightUp = 2.5;
    this.addRampBlock(0, 0, -blockIndex * this.blockLength, rampAngleUp, rampHeightUp, blockIndex++);

    // Bloc 6: Straight at height
    this.addBlock(0, rampHeightUp, -blockIndex * this.blockLength, 0, blockIndex++, this.blockMaterial);

    // Bloc 7: Downhill ramp (15 degrees)
    const rampAngleDown = -Math.PI / 12; // -15 degrees
    this.addRampBlock(0, rampHeightUp, -blockIndex * this.blockLength, rampAngleDown, -rampHeightUp, blockIndex++);

    // Blocs 8-10: Final straight line
    for (let i = 0; i < 3; i++) {
      this.addBlock(0, 0, -(blockIndex) * this.blockLength, 0, blockIndex++, this.blockMaterial);
    }

    // Bloc 11: Finish line (red)
    this.addBlock(0, 0, -blockIndex * this.blockLength, 0, blockIndex++, this.finishMaterial);

    // Add checkpoints at start, middle, and finish
    this.addCheckpoint(this.blocks[0], 0); // Start
    this.addCheckpoint(this.blocks[6], 1); // Middle (at elevated block)
    this.addCheckpoint(this.blocks[blockIndex - 1], 2); // Finish

    console.log('Track créée:', blockIndex, 'blocs,', this.checkpoints.length, 'checkpoints');

    // Add white edge markers on track sides for visibility
    this.addEdgeMarkers();

    // Debug: log block positions
    this.blocks.forEach((b, i) => {
      console.log(
        `Bloc ${i}: position (${b.position.x.toFixed(1)}, ${b.position.y.toFixed(1)}, ${b.position.z.toFixed(1)})`
      );
    });
  }

  addEdgeMarkers() {
    // Add white boundary lines on track edges
    const markerMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x333333,
      metalness: 0.1,
      roughness: 0.8,
    });

    // Create markers for each block
    this.blocks.forEach((blockData) => {
      const blockPos = blockData.position;
      const trackWidth = this.blockWidth; // 8 units

      // Left edge marker
      const leftMarkerGeometry = new THREE.BoxGeometry(0.2, 0.5, this.blockLength);
      const leftMarker = new THREE.Mesh(leftMarkerGeometry, markerMaterial);
      leftMarker.position.set(
        blockPos.x - trackWidth / 2 - 0.1,
        blockPos.y + 0.3,
        blockPos.z
      );
      leftMarker.castShadow = true;
      leftMarker.receiveShadow = true;
      this.scene.add(leftMarker);

      // Right edge marker
      const rightMarkerGeometry = new THREE.BoxGeometry(0.2, 0.5, this.blockLength);
      const rightMarker = new THREE.Mesh(rightMarkerGeometry, markerMaterial);
      rightMarker.position.set(
        blockPos.x + trackWidth / 2 + 0.1,
        blockPos.y + 0.3,
        blockPos.z
      );
      rightMarker.castShadow = true;
      rightMarker.receiveShadow = true;
      this.scene.add(rightMarker);
    });
  }

  addBlock(x, y, z, rotationY, blockIndex, material = null) {
    const geometry = new THREE.BoxGeometry(this.blockWidth, this.blockHeight, this.blockLength);
    const useMaterial = material || this.blockMaterial;
    const mesh = new THREE.Mesh(geometry, useMaterial);

    mesh.position.set(x, y, z);
    mesh.rotation.y = rotationY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    this.scene.add(mesh);
    this.blocks.push({
      mesh,
      blockIndex,
      position: mesh.position.clone(),
    });
  }

  addRampBlock(x, y, z, rotationX, heightDelta, blockIndex) {
    const geometry = new THREE.BoxGeometry(this.blockWidth, this.blockHeight, this.blockLength);
    const mesh = new THREE.Mesh(geometry, this.blockMaterial);

    // Center of block for proper rotation
    mesh.position.set(x, y + heightDelta * 0.5, z);
    mesh.rotation.x = rotationX;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    this.scene.add(mesh);
    this.blocks.push({
      mesh,
      blockIndex,
      position: mesh.position.clone(),
      isRamp: true,
      rampAngle: rotationX,
    });
  }

  addCheckpoint(blockData, checkpointIndex) {
    // Green luminous arch (torus) - standing upright
    const torusGeometry = new THREE.TorusGeometry(4, 0.3, 8, 20);
    const checkpointMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      emissive: 0x00ff00,
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.2,
    });

    const checkpoint = new THREE.Mesh(torusGeometry, checkpointMaterial);

    // Position at block center, raised above track
    checkpoint.position.copy(blockData.position);
    checkpoint.position.y += 3; // Raise above track
    checkpoint.rotation.y = 0; // Standing vertical (default orientation)

    checkpoint.castShadow = true;
    checkpoint.receiveShadow = true;

    this.scene.add(checkpoint);
    this.checkpoints.push({
      mesh: checkpoint,
      blockIndex: blockData.blockIndex,
      position: checkpoint.position.clone(),
      triggered: false,
    });
  }

  getCheckpoints() {
    return this.checkpoints;
  }

  getBlocks() {
    return this.blocks;
  }
}
