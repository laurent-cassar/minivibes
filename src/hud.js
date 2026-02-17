export class HUD {
  constructor() {
    // Create HUD container
    const hudElement = document.getElementById('hud');

    // Timer - top left
    this.timerDiv = document.createElement('div');
    this.timerDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 20px;
      color: white;
      font-size: 32px;
      font-family: monospace;
      text-shadow: 2px 2px black;
      font-weight: bold;
      z-index: 100;
    `;
    this.timerDiv.textContent = '⏱ 0.000';
    hudElement.appendChild(this.timerDiv);

    // Checkpoint counter - top center
    this.checkpointDiv = document.createElement('div');
    this.checkpointDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      color: yellow;
      font-size: 24px;
      font-family: monospace;
      text-shadow: 2px 2px black;
      font-weight: bold;
      z-index: 100;
    `;
    this.checkpointDiv.textContent = 'Checkpoint 0/5';
    hudElement.appendChild(this.checkpointDiv);

    // Best time - top right
    this.bestTimeDiv = document.createElement('div');
    this.bestTimeDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      color: #aaa;
      font-size: 20px;
      font-family: monospace;
      text-shadow: 2px 2px black;
      z-index: 100;
    `;
    this.bestTimeDiv.textContent = 'Best: --:--';
    hudElement.appendChild(this.bestTimeDiv);

    // Speed - bottom left
    this.speedDiv = document.createElement('div');
    this.speedDiv.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      color: #00ff00;
      font-size: 16px;
      font-family: monospace;
      text-shadow: 2px 2px black;
      font-weight: bold;
      z-index: 100;
    `;
    this.speedDiv.textContent = '0 km/h';
    hudElement.appendChild(this.speedDiv);

    // Finish screen (initially hidden)
    this.finishScreenDiv = document.createElement('div');
    this.finishScreenDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      padding: 40px;
      border-radius: 10px;
      text-align: center;
      color: white;
      font-family: monospace;
      display: none;
      z-index: 200;
    `;
    hudElement.appendChild(this.finishScreenDiv);
  }

  update(currentTime, checkpointIndex, totalCheckpoints, speed, bestTime) {
    // Update timer
    this.timerDiv.textContent = `⏱ ${currentTime.toFixed(3)}`;

    // Update checkpoint
    if (checkpointIndex >= 0) {
      this.checkpointDiv.textContent = `Checkpoint ${checkpointIndex + 1}/${totalCheckpoints}`;
    } else {
      this.checkpointDiv.textContent = `Checkpoint 0/${totalCheckpoints}`;
    }

    // Update best time
    if (bestTime === Infinity || bestTime === null) {
      this.bestTimeDiv.textContent = 'Best: --:--';
    } else {
      this.bestTimeDiv.textContent = `Best: ${bestTime.toFixed(3)}`;
    }

    // Update speed (km/h)
    const speedKmh = Math.abs(speed) * 3.6; // m/s to km/h
    this.speedDiv.textContent = `${Math.round(speedKmh)} km/h`;
  }

  showFinishScreen(finalTime, bestTime) {
    let bestTimeText = 'No previous record';
    if (bestTime !== Infinity && bestTime !== null) {
      bestTimeText = `Best: ${bestTime.toFixed(3)}s`;
    }

    let messageText = `Race Finished!`;
    if (finalTime < bestTime) {
      messageText = `🎉 NEW RECORD! 🎉`;
    }

    this.finishScreenDiv.innerHTML = `
      <h1 style="font-size: 48px; margin-bottom: 20px;">${messageText}</h1>
      <p style="font-size: 32px; color: #ffff00; margin-bottom: 10px;">Time: ${finalTime.toFixed(3)}s</p>
      <p style="font-size: 24px; color: #aaa; margin-bottom: 30px;">${bestTimeText}</p>
      <p style="font-size: 20px; color: #00ff00;">Press SPACE to restart</p>
    `;
    this.finishScreenDiv.style.display = 'block';
  }

  hideFinishScreen() {
    this.finishScreenDiv.style.display = 'none';
  }
}
