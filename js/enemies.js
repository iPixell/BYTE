const viruses = [
  {
    type: "virus",
    x: 190,
    y: 70,
    startX: 190,
    startY: 70,
    speed: 0.35,
    health: 3,
    active: true,
  },
  {
    type: "glitch",
    x: 330,
    y: 200,
    startX: 330,
    startY: 200,
    speed: 0.65,
    health: 2,
    active: true,
    timer: 0,
    dirX: 1,
    dirY: 0,
  },
  {
    type: "malware",
    x: 410,
    y: 90,
    startX: 410,
    startY: 90,
    speed: 0.4,
    health: 5,
    active: true,
    direction: 1,
  },
];

let energy = 100;
let damageCooldown = 0;

// Reset all enemies
function resetEnemies() {
  for (const enemy of viruses) {
    enemy.x = enemy.startX;
    enemy.y = enemy.startY;
    enemy.active = true;

    if (enemy.type === "virus") {
      enemy.health = 3;
    }

    if (enemy.type === "glitch") {
      enemy.health = 2;
      enemy.timer = 0;
      enemy.dirX = 1;
      enemy.dirY = 0;
    }

    if (enemy.type === "malware") {
      enemy.health = 5;
      enemy.direction = 1;
    }
  }
}

// Update enemy AI
function updateEnemies() {
  for (const enemy of viruses) {
    if (!enemy.active) continue;

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    // VIRUS: Chase BYTE
    if (enemy.type === "virus") {
      if (distance > 0) {
        enemy.x += (dx / distance) * enemy.speed;
        enemy.y += (dy / distance) * enemy.speed;
      }
    }

    // GLITCH: Random movement
    if (enemy.type === "glitch") {
      enemy.timer++;

      if (enemy.timer >= 35) {
        enemy.dirX = Math.random() * 2 - 1;
        enemy.dirY = Math.random() * 2 - 1;

        const magnitude =
          Math.sqrt(enemy.dirX * enemy.dirX + enemy.dirY * enemy.dirY) || 1;

        enemy.dirX /= magnitude;
        enemy.dirY /= magnitude;

        enemy.timer = 0;
      }

      enemy.x += enemy.dirX * enemy.speed;
      enemy.y += enemy.dirY * enemy.speed;

      // Keep GLITCH inside its patrol area
      if (enemy.x < enemy.startX - 35 || enemy.x > enemy.startX + 35) {
        enemy.dirX *= -1;
      }

      if (enemy.y < enemy.startY - 35 || enemy.y > enemy.startY + 35) {
        enemy.dirY *= -1;
      }

      enemy.x = Math.max(
        enemy.startX - 35,
        Math.min(enemy.startX + 35, enemy.x),
      );

      enemy.y = Math.max(
        enemy.startY - 35,
        Math.min(enemy.startY + 35, enemy.y),
      );
    }

    // MALWARE: Patrol horizontally
    if (enemy.type === "malware") {
      enemy.x += enemy.speed * enemy.direction;

      if (enemy.x > enemy.startX + 35) {
        enemy.direction = -1;
      }

      if (enemy.x < enemy.startX - 35) {
        enemy.direction = 1;
      }
    }

    // Collision with BYTE
    const collisionX = player.x - enemy.x;
    const collisionY = player.y - enemy.y;

    const collisionDistance = Math.sqrt(
      collisionX * collisionX + collisionY * collisionY,
    );

    if (collisionDistance < 9 && damageCooldown <= 0) {
      energy = Math.max(0, energy - 10);

      damageCooldown = 60;

      document.getElementById("energyCounter").textContent = energy;
    }
  }

  if (damageCooldown > 0) {
    damageCooldown--;
  }
}

// Draw enemy sprites
function drawEnemies(ctx, cameraX, cameraY) {
  for (const enemy of viruses) {
    if (!enemy.active) continue;

    const x = Math.round(enemy.x - cameraX);
    const y = Math.round(enemy.y - cameraY);

    // VIRUS
    if (enemy.type === "virus") {
      ctx.fillStyle = "rgba(255, 40, 100, 0.2)";
      ctx.fillRect(x - 6, y - 6, 13, 13);

      ctx.fillStyle = "#ff315f";
      ctx.fillRect(x - 3, y - 3, 7, 7);
      ctx.fillRect(x - 5, y - 1, 11, 3);
      ctx.fillRect(x - 1, y - 6, 3, 3);
      ctx.fillRect(x - 1, y + 4, 3, 3);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 2, y - 1, 2, 2);
      ctx.fillRect(x + 2, y - 1, 2, 2);
    }

    // GLITCH
    if (enemy.type === "glitch") {
      const offset = Math.floor(Date.now() / 100) % 3;

      ctx.fillStyle = "rgba(180, 60, 255, 0.2)";
      ctx.fillRect(x - 7, y - 7, 15, 15);

      ctx.fillStyle = "#9d45ff";
      ctx.fillRect(x - 4, y - 3, 8, 7);

      ctx.fillStyle = "#e8a4ff";
      ctx.fillRect(x - 6 + offset, y - 5, 3, 2);
      ctx.fillRect(x + 3 - offset, y + 3, 4, 2);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 2, y - 1, 2, 2);
      ctx.fillRect(x + 2, y - 1, 2, 2);
    }

    // MALWARE
    if (enemy.type === "malware") {
      ctx.fillStyle = "rgba(255, 120, 30, 0.2)";
      ctx.fillRect(x - 8, y - 8, 17, 17);

      ctx.fillStyle = "#a34b2f";
      ctx.fillRect(x - 5, y - 5, 11, 10);

      ctx.fillStyle = "#ff783f";
      ctx.fillRect(x - 3, y - 3, 7, 6);

      ctx.fillStyle = "#fff0c2";
      ctx.fillRect(x - 3, y - 1, 2, 2);
      ctx.fillRect(x + 2, y - 1, 2, 2);
    }

    // Health bar
    const maxHealth = {
      virus: 3,
      glitch: 2,
      malware: 5,
    };

    const barWidth = 12;
    const healthWidth = Math.max(
      0,
      (enemy.health / maxHealth[enemy.type]) * barWidth,
    );

    ctx.fillStyle = "#293448";
    ctx.fillRect(x - 6, y - 11, barWidth, 2);

    ctx.fillStyle = "#4dffb5";
    ctx.fillRect(x - 6, y - 11, healthWidth, 2);
  }
}
