const projectiles = [];
const explosions = [];

let attackCooldown = 0;

function shootProjectile() {
  if (attackCooldown > 0) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const dir = directions[player.direction];

  projectiles.push({
    x: player.x,
    y: player.y,
    vx: dir.x * 3,
    vy: dir.y * 3,
    life: 55,
  });

  attackCooldown = 18;
}

function updateCombat() {
  if (attackCooldown > 0) {
    attackCooldown--;
  }

  if (input.attack) {
    shootProjectile();
  }

  // Update projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    if (
      p.life <= 0 ||
      p.x < 0 ||
      p.y < 0 ||
      p.x > WORLD_WIDTH ||
      p.y > WORLD_HEIGHT
    ) {
      projectiles.splice(i, 1);
      continue;
    }

    // Projectile collision
    for (const virus of viruses) {
      if (!virus.active) continue;

      const dx = p.x - virus.x;
      const dy = p.y - virus.y;

      if (Math.sqrt(dx * dx + dy * dy) < 9) {
        virus.health -= boltDamage;

        projectiles.splice(i, 1);

        if (virus.health <= 0) {
          virus.active = false;

          explosions.push({
            x: virus.x,
            y: virus.y,
            life: 15,
          });
        }

        break;
      }
    }
  }

  // Update explosions
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].life--;

    if (explosions[i].life <= 0) {
      explosions.splice(i, 1);
    }
  }
}

function drawCombat(ctx, cameraX, cameraY) {
  // Energy projectiles
  for (const p of projectiles) {
    const x = Math.round(p.x - cameraX);
    const y = Math.round(p.y - cameraY);

    ctx.fillStyle = "rgba(50, 210, 255, 0.3)";
    ctx.fillRect(x - 4, y - 4, 9, 9);

    ctx.fillStyle = "#35eaff";
    ctx.fillRect(x - 2, y - 2, 5, 5);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }

  // Pixel explosions
  for (const explosion of explosions) {
    const x = Math.round(explosion.x - cameraX);
    const y = Math.round(explosion.y - cameraY);

    const size = Math.max(1, Math.floor(explosion.life / 3));

    ctx.fillStyle = "#ff4ce8";
    ctx.fillRect(x - size, y - size, size * 2, size * 2);

    ctx.fillStyle = "#50eaff";
    ctx.fillRect(x - size - 2, y, 2, 2);
    ctx.fillRect(x + size, y, 2, 2);
  }
}
