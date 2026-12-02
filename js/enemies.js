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
    hitX: 0,
    hitY: 0,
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
    hitX: 0,
    hitY: 0,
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
    hitX: 0,
    hitY: 0,
  },
];

let energy = 100;
let damageCooldown = 0;

function resetEnemies() {
  viruses.forEach((enemy) => {
    enemy.x = enemy.startX;
    enemy.y = enemy.startY;
    enemy.active = true;
    enemy.health = enemy.maxHealth;
    enemy.hitFlash = 0;
    enemy.hitX = 0;
    enemy.hitY = 0;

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

function updateEnemies() {
  if (damageCooldown > 0) {
    damageCooldown--;
  }

  viruses.forEach((enemy) => {
    if (!enemy.active) return;

    // Virus mengejar player
    if (enemy.type === "virus") {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0) {
        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;
      }
    }

    // Glitch bergerak tidak beraturan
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

    // Malware bergerak horizontal
    if (enemy.type === "malware") {
      enemy.x += enemy.direction * enemy.speed;

      if (Math.abs(enemy.x - enemy.startX) > 35) {
        enemy.direction *= -1;
      }
    }

    // Tabrakan dengan player
    const distanceToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);

    if (distanceToPlayer < 9 && damageCooldown <= 0) {
      energy -= 10;
      damageCooldown = 60;

      if (energy < 0) {
        energy = 0;
      }

      const energyCounter = document.getElementById("energyCounter");
      if (energyCounter) {
        energyCounter.textContent = energy + "%";
      }
    }

    // Kurangi durasi animasi terkena serangan
    if (enemy.hitFlash > 0) {
      enemy.hitFlash--;
    }
  });
}

function drawEnemies(ctx, cameraX = 0, cameraY = 0) {
  viruses.forEach((enemy) => {
    if (!enemy.active) return;

    const x = Math.round(enemy.x - cameraX);
    const y = Math.round(enemy.y - cameraY);

    // Animasi reaksi terkena serangan
    if (enemy.hitFlash > 0) {
      ctx.save();

      ctx.globalAlpha = Math.min(1, enemy.hitFlash / 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 8, y - 8, 17, 17);

      ctx.fillStyle = "#35eaff";
      ctx.fillRect(x - 6, y - 6, 13, 13);

      ctx.restore();
    }

    // Animasi getaran saat terkena serangan
    const shake = enemy.hitFlash > 0 ? (Math.random() - 0.5) * 3 : 0;

    const drawX = Math.round(x + shake);

    // VIRUS
    if (enemy.type === "virus") {
      ctx.fillStyle = "#ff315f";
      ctx.fillRect(drawX - 4, y - 4, 8, 8);

      ctx.fillStyle = "#ff6688";
      ctx.fillRect(drawX - 2, y - 6, 4, 2);
      ctx.fillRect(drawX - 2, y + 4, 4, 2);
      ctx.fillRect(drawX - 6, y - 2, 2, 4);
      ctx.fillRect(drawX + 4, y - 2, 2, 4);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 2, y - 2, 1, 1);
      ctx.fillRect(drawX + 2, y - 2, 1, 1);
    }

    // GLITCH
    if (enemy.type === "glitch") {
      const glitchOffset = Math.floor(Date.now() / 100) % 3;

      ctx.fillStyle = "#b44cff";
      ctx.fillRect(drawX - 4, y - 4, 8, 8);

      ctx.fillStyle = "#e6aaff";
      ctx.fillRect(drawX - 5 + glitchOffset, y - 2, 3, 2);
      ctx.fillRect(drawX + 2 - glitchOffset, y + 1, 4, 2);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 1, y - 1, 2, 2);
    }

    // MALWARE
    if (enemy.type === "malware") {
      ctx.fillStyle = "#ff9d32";
      ctx.fillRect(drawX - 5, y - 4, 10, 8);

      ctx.fillStyle = "#ffcf70";
      ctx.fillRect(drawX - 3, y - 6, 6, 2);
      ctx.fillRect(drawX - 3, y + 4, 6, 2);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(drawX - 3, y - 1, 2, 2);
      ctx.fillRect(drawX + 2, y - 1, 2, 2);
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
