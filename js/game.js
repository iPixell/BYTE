const gameCanvas = document.getElementById("gameCanvas");
const ctx = gameCanvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

let gameRunning = false;
let gamePaused = false;
let totalData = 0;
let totalGlitchFragments = 0;
let collectionEffects = [];

const camera = {
  x: 0,
  y: 0,
};

function updatePlayer() {
  if (input.up) {
    player.y -= player.speed;
    player.direction = "up";
  }

  if (input.down) {
    player.y += player.speed;
    player.direction = "down";
  }

  if (input.left) {
    player.x -= player.speed;
    player.direction = "left";
  }

  if (input.right) {
    player.x += player.speed;
    player.direction = "right";
  }

  player.x = Math.max(6, Math.min(WORLD_WIDTH - 6, player.x));
  player.y = Math.max(6, Math.min(WORLD_HEIGHT - 6, player.y));
}

function updateCamera() {
  camera.x = player.x - 120;
  camera.y = player.y - 80;

  camera.x = Math.max(0, Math.min(WORLD_WIDTH - 240, camera.x));
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - 160, camera.y));
}

function collectData() {
  if (currentZone === "server") {
    for (const bit of dataBits) {
      if (!bit.active) continue;

      const dx = player.x - bit.x;
      const dy = player.y - bit.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 8) {
        bit.active = false;
        totalData++;

        // Update counter
        document.getElementById("dataCounter").textContent = totalData;

        // Create collection effect
        collectionEffects.push({
          x: bit.x,
          y: bit.y - 8,
          life: 30,
        });
      }
    }
  }
}

function updateZoneHUD() {
  const isGlitch = currentZone === "glitch";

  document.getElementById("currentServerLabel").textContent = isGlitch
    ? "GLITCH ZONE"
    : "SERVER CORE";

  document.getElementById("resourceLabel").textContent = isGlitch
    ? "GLITCH FRAGMENTS"
    : "DATA BITS";

  document.getElementById("dataCounter").textContent = isGlitch
    ? totalGlitchFragments
    : totalData;
}

function renderGame() {
  ctx.clearRect(0, 0, 240, 160);

  drawWorld(ctx, camera.x, camera.y);

  drawZonePortal(ctx, camera.x, camera.y);

  drawWorldEffects(ctx, camera.x, camera.y);

  drawCollectionEffects(ctx, camera.x, camera.y);

  drawNetworkNodes(ctx, camera.x, camera.y);

  drawTerminal(ctx, camera.x, camera.y);

  drawEnemies(ctx, camera.x, camera.y);

  drawCombat(ctx, camera.x, camera.y);

  if (damageCooldown > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
    return;
  }

  drawPlayer(ctx, player.x - camera.x, player.y - camera.y);
}

function gameLoop() {
  if (!gameRunning) return;

  try {
    if (!gamePaused) {
      // Update player movement
      updatePlayer();

      // Update world effects
      updateWorldEffects();

      // Update enemies
      updateEnemies();

      // Update combat system
      updateCombat();

      // Update camera position
      updateCamera();

      // Update interactive systems
      updateTerminal();
      updateNetworkInteraction();
      updateZoneInteraction();

      // Collect resources
      collectData();
      collectGlitchFragments();

      // Update visual effects
      updateCollectionEffects();

      // Render everything
      renderGame();
    }

    requestAnimationFrame(gameLoop);
  } catch (error) {
    gameRunning = false;

    console.error("GAME LOOP ERROR:", error);

    const message = document.querySelector(".game-message");

    if (message) {
      message.textContent = "GAME ERROR: " + error.message;
      message.style.color = "#ff465c";
      message.style.display = "block";
    }
  }
}

function startGame() {
  const message = document.querySelector(".game-message");

  try {
    document.getElementById("mainMenu").classList.add("hidden");
    document.getElementById("gameScreen").classList.remove("hidden");

    message.textContent = "INITIALIZING GAME...";
    message.style.display = "block";
    message.style.color = "#44eaff";

    console.log("START 1: Game screen opened");

    player.x = 120;
    player.y = 80;
    player.direction = "down";

    totalData = 0;
    totalGlitchFragments = 0;

    console.log("START 2: Player initialized");

    energy = maxEnergy;
    damageCooldown = 0;
    attackCooldown = 0;
    input.attack = false;

    projectiles.length = 0;
    projectileTrails.length = 0;
    explosions.length = 0;
    hitEffects.length = 0;
    deathEffects.length = 0;
    blastEffects.length = 0;

    console.log("START 3: Combat initialized");

    dataBits.forEach((bit) => (bit.active = true));
    glitchBits.forEach((bit) => (bit.active = true));

    updateZoneHUD();
    resetEnemies();

    console.log("START 4: Enemies initialized");

    document.getElementById("energyCounter").textContent = "100";

    camera.x = 0;
    camera.y = 0;

    gamePaused = false;
    gameRunning = true;

    document.getElementById("pauseOverlay").classList.add("hidden");

    collectionEffects = [];

    initializeWorldEffects();

    console.log("START 5: World initialized");

    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    gameLoop();
  } catch (error) {
    gameRunning = false;

    console.error("START GAME ERROR:", error);

    message.textContent = "ERROR: " + error.message;
    message.style.color = "#ff465c";
    message.style.display = "block";
  }
}

function togglePause() {
  if (!gameRunning) return;

  gamePaused = !gamePaused;

  document
    .getElementById("pauseOverlay")
    .classList.toggle("hidden", !gamePaused);

  Object.keys(input).forEach((key) => (input[key] = false));
}

document.getElementById("pauseButton").addEventListener("click", togglePause);

document.getElementById("resumeButton").addEventListener("click", togglePause);

document.getElementById("exitButton").addEventListener("click", () => {
  gameRunning = false;
  gamePaused = false;

  document.getElementById("gameScreen").classList.add("hidden");
  document.getElementById("mainMenu").classList.remove("hidden");
});

function updateCollectionEffects() {
  for (const effect of collectionEffects) {
    effect.y -= 0.4;
    effect.life--;
  }

  collectionEffects = collectionEffects.filter((effect) => effect.life > 0);
}

function drawCollectionEffects(ctx, cameraX, cameraY) {
  for (const effect of collectionEffects) {
    const x = effect.x - cameraX;
    const y = effect.y - cameraY;

    const opacity = effect.life / 30;

    ctx.save();

    ctx.globalAlpha = opacity;
    ctx.fillStyle = effect.color || "#44eaff";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";

    ctx.fillText(effect.text || "+1 DATA", x, y);

    ctx.restore();
  }
}

function collectGlitchFragments() {
  if (currentZone !== "glitch") return;

  for (const bit of glitchBits) {
    if (!bit.active) continue;

    const dx = player.x - bit.x;
    const dy = player.y - bit.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 8) {
      bit.active = false;
      totalGlitchFragments++;

      // Update HUD
      updateZoneHUD();

      // Create glitch collection effect
      collectionEffects.push({
        x: bit.x,
        y: bit.y - 8,
        life: 30,
        text: "+1 FRAGMENT",
        color: "#ff45c8",
      });
    }
  }
}
