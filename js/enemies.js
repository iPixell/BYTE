const viruses = [
  {
    type: "virus",
    x: 190,
    y: 70,
    startX: 190,
    startY: 70,
    speed: 0.35,
    health: 3,
    maxHealth: 3,
    active: true,
    hitFlash: 0,
    hitShake: 0,
    hitVX: 0,
    hitVY: 0,
    hitOpacity: 1,
  },
  {
    type: "glitch",
    x: 330,
    y: 200,
    startX: 330,
    startY: 200,
    speed: 0.65,
    health: 2,
    maxHealth: 2,
    active: true,
    timer: 0,
    dirX: 1,
    dirY: 1,
    hitFlash: 0,
    hitShake: 0,
    hitVX: 0,
    hitVY: 0,
    hitOpacity: 1,
  },
  {
    type: "malware",
    x: 410,
    y: 90,
    startX: 410,
    startY: 90,
    speed: 0.4,
    health: 5,
    maxHealth: 5,
    active: true,
    direction: 1,
    hitFlash: 0,
    hitShake: 0,
    hitVX: 0,
    hitVY: 0,
    hitOpacity: 1,
  },
];

let energy = 100;
let damageCooldown = 0;

// RESET ENEMIES
function resetEnemies() {
  viruses.forEach((enemy) => {
    enemy.x = enemy.startX;
    enemy.y = enemy.startY;

    enemy.active = true;
    enemy.health = enemy.maxHealth;

    enemy.hitFlash = 0;
    enemy.hitShake = 0;
    enemy.hitVX = 0;
    enemy.hitVY = 0;
    enemy.hitOpacity = 1;

    if (enemy.type === "glitch") {
      enemy.timer = 0;
      enemy.dirX = 1;
      enemy.dirY = 1;
    }

    if (enemy.type === "malware") {
      enemy.direction = 1;
    }
  });

  energy = 100;
  damageCooldown = 0;

  const energyCounter = document.getElementById("energyCounter");

  if (energyCounter) {
    energyCounter.textContent = energy + "%";
  }
}

// UPDATE ENEMIES
function updateEnemies() {
  if (damageCooldown > 0) {
    damageCooldown--;
  }

  viruses.forEach((enemy) => {
    if (!enemy.active) return;

    // VIRUS MOVEMENT
    if (enemy.type === "virus") {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0) {
        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;
      }
    }

    // GLITCH MOVEMENT
    if (enemy.type === "glitch") {
      enemy.timer++;

      if (enemy.timer > 45) {
        enemy.dirX = Math.random() * 2 - 1;
        enemy.dirY = Math.random() * 2 - 1;
        enemy.timer = 0;
      }

      enemy.x += enemy.dirX * enemy.speed;
      enemy.y += enemy.dirY * enemy.speed;

      if (Math.abs(enemy.x - enemy.startX) > 35) {
        enemy.dirX *= -1;
      }

      if (Math.abs(enemy.y - enemy.startY) > 35) {
        enemy.dirY *= -1;
      }
    }

    // MALWARE MOVEMENT
    if (enemy.type === "malware") {
      enemy.x += enemy.direction * enemy.speed;

      if (Math.abs(enemy.x - enemy.startX) > 35) {
        enemy.direction *= -1;
      }
    }

    // DAMAGE KNOCKBACK
    if (enemy.hitShake > 0) {
      enemy.x += enemy.hitVX;
      enemy.y += enemy.hitVY;

      enemy.hitVX *= 0.72;
      enemy.hitVY *= 0.72;

      enemy.hitShake--;
    } else {
      enemy.hitVX = 0;
      enemy.hitVY = 0;
    }

    // DAMAGE OPACITY
    if (enemy.hitFlash > 0) {
      enemy.hitOpacity = Math.floor(Date.now() / 45) % 2 === 0 ? 0.35 : 1;

      enemy.hitFlash--;
    } else {
      enemy.hitOpacity = 1;
    }

    // PLAYER COLLISION
    const distanceToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);

    if (distanceToPlayer < 9 && damageCooldown <= 0) {
      energy = Math.max(0, energy - 10);
      damageCooldown = 60;

      const energyCounter = document.getElementById("energyCounter");

      if (energyCounter) {
        energyCounter.textContent = energy + "%";
      }
    }
  });
}

// DRAW ENEMIES
function drawEnemies(ctx, cameraX = 0, cameraY = 0) {
  viruses.forEach((enemy) => {
    if (!enemy.active) return;

    const x = Math.round(enemy.x - cameraX);
    const y = Math.round(enemy.y - cameraY);

    // ENEMY SHAKE
    const shake = enemy.hitShake > 0 ? Math.sin(Date.now() * 0.09) * 2 : 0;

    const verticalShake =
      enemy.hitShake > 0 ? Math.cos(Date.now() * 0.12) * 1.5 : 0;

    const drawX = Math.round(x + shake);
    const drawY = Math.round(y + verticalShake);

    ctx.save();

    // DAMAGE OPACITY
    ctx.globalAlpha = enemy.hitOpacity ?? 1;

    // VIRUS - ORIGINAL DESIGN
    if (enemy.type === "virus") {
      ctx.fillStyle = "#ff315f";
      ctx.fillRect(drawX - 4, drawY - 4, 8, 8);

      ctx.fillStyle = "#ff6688";
      ctx.fillRect(drawX - 2, drawY - 6, 4, 2);
      ctx.fillRect(drawX - 2, drawY + 4, 4, 2);
      ctx.fillRect(drawX - 6, drawY - 2, 2, 4);
      ctx.fillRect(drawX + 4, drawY - 2, 2, 4);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 2, drawY - 2, 1, 1);
      ctx.fillRect(drawX + 2, drawY - 2, 1, 1);
    }

    // GLITCH - ORIGINAL DESIGN
    if (enemy.type === "glitch") {
      const glitchOffset = Math.floor(Date.now() / 100) % 3;

      ctx.fillStyle = "#b44cff";
      ctx.fillRect(drawX - 4, drawY - 4, 8, 8);

      ctx.fillStyle = "#e6aaff";
      ctx.fillRect(drawX - 5 + glitchOffset, drawY - 2, 3, 2);

      ctx.fillRect(drawX + 2 - glitchOffset, drawY + 1, 4, 2);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 1, drawY - 1, 2, 2);
    }

    // MALWARE - ORIGINAL DESIGN
    if (enemy.type === "malware") {
      ctx.fillStyle = "#ff9d32";
      ctx.fillRect(drawX - 5, drawY - 4, 10, 8);

      ctx.fillStyle = "#ffcf70";
      ctx.fillRect(drawX - 3, drawY - 6, 6, 2);
      ctx.fillRect(drawX - 3, drawY + 4, 6, 2);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 3, drawY - 1, 2, 2);
      ctx.fillRect(drawX + 2, drawY - 1, 2, 2);
    }

    ctx.restore();

    // DAMAGE FLASH
    if (enemy.hitFlash > 0) {
      ctx.save();

      ctx.globalAlpha = (enemy.hitFlash / 12) * 0.7;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 7, drawY - 7, 14, 14);

      ctx.restore();
    }

    // HEALTH BAR
    const barWidth = 14;
    const healthRatio = Math.max(0, enemy.health / enemy.maxHealth);

    ctx.fillStyle = "#25283d";
    ctx.fillRect(x - 7, y - 11, barWidth, 2);

    ctx.fillStyle =
      healthRatio > 0.5
        ? "#36ff91"
        : healthRatio > 0.25
          ? "#ffd447"
          : "#ff315f";

    ctx.fillRect(x - 7, y - 11, barWidth * healthRatio, 2);
  });
}
