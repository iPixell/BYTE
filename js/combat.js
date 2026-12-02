const projectiles = [];
const projectileTrails = [];
const explosions = [];
const hitEffects = [];
const deathEffects = [];

window.attackCooldown = 0;

console.log("COMBAT.JS BERHASIL DIMUAT");

function createPixelParticles(x, y, color, amount, force = 1) {
  const particles = [];

  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.8 + Math.random() * 2.5) * force;
    const life = 24 + Math.floor(Math.random() * 16);

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() > 0.5 ? 2 : 1,
      color,
      life,
      maxLife: life,
    });
  }

  return particles;
}

function getEnemyColor(enemy) {
  if (enemy.type === "virus") return "#ff315f";
  if (enemy.type === "glitch") return "#c77dff";
  return "#ff9b54";
}

function shootProjectile() {
  if (window.attackCooldown > 0) return;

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

  window.attackCooldown = 18;
}

function createHitEffect(enemy) {
  const color = getEnemyColor(enemy);

  hitEffects.push({
    x: enemy.x,
    y: enemy.y,
    life: 18,
    maxLife: 18,
    particles: createPixelParticles(enemy.x, enemy.y, color, 14, 1.5),
  });

  enemy.hitFlash = 9;
  enemy.hitX = -0.8;
  enemy.hitY = -0.8;
}

function createDeathEffect(enemy) {
  const color = getEnemyColor(enemy);

  deathEffects.push({
    x: enemy.x,
    y: enemy.y,
    type: enemy.type,
    color,
    life: 42,
    maxLife: 42,
    particles: createPixelParticles(enemy.x, enemy.y, color, 32, 2.2),
  });

  explosions.push({
    x: enemy.x,
    y: enemy.y,
    life: 24,
    maxLife: 24,
  });

  enemy.active = false;
}

function updateParticles(particles, drag = 0.97) {
  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;

    particle.vx *= drag;
    particle.vy *= drag;

    particle.vy += 0.025;
    particle.life--;
  }

  return particles.filter((p) => p.life > 0);
}

function updateCombat() {
  if (window.attackCooldown > 0) {
    window.attackCooldown--;
  }

  if (input.attack) {
    shootProjectile();
  }

  // PROJECTILES
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    // Simpan jejak pixel projectile
    projectileTrails.push({
      x: p.x,
      y: p.y,
      life: 9,
      maxLife: 9,
      size: 2,
    });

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

    for (const enemy of viruses) {
      if (!enemy.active) continue;

      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;

      if (Math.hypot(dx, dy) < 9) {
        enemy.health -= boltDamage;

        createHitEffect(enemy);

        projectiles.splice(i, 1);

        if (enemy.health <= 0) {
          createDeathEffect(enemy);
        }

        break;
      }
    }
  }

  // UPDATE PROJECTILE TRAILS
  for (let i = projectileTrails.length - 1; i >= 0; i--) {
    projectileTrails[i].life--;

    if (projectileTrails[i].life <= 0) {
      projectileTrails.splice(i, 1);
    }
  }

  // ENEMY HIT ANIMATION
  for (const enemy of viruses) {
    if (enemy.hitFlash > 0) {
      enemy.hitFlash--;
    }
  }

  // HIT EFFECTS
  for (let i = hitEffects.length - 1; i >= 0; i--) {
    const effect = hitEffects[i];

    effect.life--;
    effect.particles = updateParticles(effect.particles, 0.94);

    if (effect.life <= 0) {
      hitEffects.splice(i, 1);
    }
  }

  // DEATH EFFECTS
  for (let i = deathEffects.length - 1; i >= 0; i--) {
    const effect = deathEffects[i];

    effect.life--;
    effect.particles = updateParticles(effect.particles, 0.97);

    if (effect.life <= 0) {
      deathEffects.splice(i, 1);
    }
  }

  // EXPLOSIONS
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].life--;

    if (explosions[i].life <= 0) {
      explosions.splice(i, 1);
    }
  }
}

function drawDyingEnemy(ctx, effect, x, y) {
  const progress = 1 - effect.life / effect.maxLife;

  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - progress);
  ctx.fillStyle = effect.color;

  const pieces = [
    [-5, -4, 3, 3],
    [-1, -5, 3, 3],
    [3, -3, 3, 3],
    [-4, 1, 3, 3],
    [1, 1, 3, 3],
    [-1, 5, 3, 2],
  ];

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    const offset = progress * (i % 2 === 0 ? -8 : 8);

    ctx.fillRect(
      x + piece[0] + offset,
      y + piece[1] + progress * 7,
      piece[2],
      piece[3],
    );
  }

  ctx.restore();
}

function drawParticles(ctx, particles, cameraX, cameraY) {
  for (const particle of particles) {
    const x = Math.round(particle.x - cameraX);
    const y = Math.round(particle.y - cameraY);

    ctx.save();
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(x, y, particle.size, particle.size);
    ctx.restore();
  }
}

function drawProjectileTrails(ctx, cameraX, cameraY) {
  for (const trail of projectileTrails) {
    const x = Math.round(trail.x - cameraX);
    const y = Math.round(trail.y - cameraY);

    const alpha = trail.life / trail.maxLife;

    ctx.save();
    ctx.globalAlpha = alpha * 0.65;

    ctx.fillStyle = "#087dff";
    ctx.fillRect(x - 2, y - 2, 5, 5);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#35eaff";
    ctx.fillRect(x - 1, y - 1, 3, 3);

    ctx.restore();
  }
}

function drawEnergyBolt(ctx, x, y) {
  ctx.save();

  // Lapisan cahaya luar
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#00aaff";
  ctx.fillRect(x - 6, y - 6, 13, 13);

  // Lapisan cahaya tengah
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#087dff";
  ctx.fillRect(x - 4, y - 4, 9, 9);

  // Inti energi cyan
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#35eaff";
  ctx.fillRect(x - 2, y - 2, 5, 5);

  // Inti putih
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 1, y - 1, 2, 2);

  ctx.restore();
}

function drawCombat(ctx, cameraX, cameraY) {
  // PROJECTILE TRAILS
  drawProjectileTrails(ctx, cameraX, cameraY);

  // PROJECTILES
  for (const p of projectiles) {
    const x = Math.round(p.x - cameraX);
    const y = Math.round(p.y - cameraY);

    drawEnergyBolt(ctx, x, y);
  }

  // HIT EFFECTS
  for (const effect of hitEffects) {
    const x = Math.round(effect.x - cameraX);
    const y = Math.round(effect.y - cameraY);

    const progress = 1 - effect.life / effect.maxLife;
    const radius = 3 + progress * 10;

    ctx.save();
    ctx.globalAlpha = 1 - progress;

    ctx.strokeStyle = "#35eaff";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - radius, y - radius, radius * 2, radius * 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 3, y - 3, 6, 6);

    ctx.restore();

    drawParticles(ctx, effect.particles, cameraX, cameraY);
  }

  // DEATH EFFECTS
  for (const effect of deathEffects) {
    const x = Math.round(effect.x - cameraX);
    const y = Math.round(effect.y - cameraY);

    drawDyingEnemy(ctx, effect, x, y);
    drawParticles(ctx, effect.particles, cameraX, cameraY);
  }

  // EXPLOSIONS
  for (const explosion of explosions) {
    const x = Math.round(explosion.x - cameraX);
    const y = Math.round(explosion.y - cameraY);

    const progress = 1 - explosion.life / explosion.maxLife;
    const radius = 2 + progress * 10;

    ctx.save();
    ctx.globalAlpha = 1 - progress;

    ctx.strokeStyle = "#ff35d3";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - radius, y - radius, radius * 2, radius * 2);

    ctx.fillStyle = "#35eaff";

    ctx.fillRect(x - radius - 3, y, 3, 2);
    ctx.fillRect(x + radius, y, 3, 2);
    ctx.fillRect(x, y - radius - 3, 2, 3);
    ctx.fillRect(x, y + radius, 2, 3);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 2, y - 2, 4, 4);

    ctx.restore();
  }
}
