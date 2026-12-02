const projectiles = [];
const projectileTrails = [];
const explosions = [];
const hitEffects = [];
const deathEffects = [];
const blastEffects = [];

window.attackCooldown = 0;

console.log("COMBAT.JS BERHASIL DIMUAT");

// ==========================================
// ENEMY COLORS
// ==========================================

function getEnemyColor(enemy) {
  if (enemy.type === "virus") return "#ff315f";
  if (enemy.type === "glitch") return "#c77dff";
  return "#ff9b54";
}

function getEnemyPalette(enemy) {
  const palettes = {
    virus: ["#ff315f", "#ff6685", "#d91e49", "#ff9eb2"],
    glitch: ["#c77dff", "#dfadff", "#9946db", "#edceff"],
    malware: ["#ff9b54", "#ffc080", "#e87532", "#ffe0bd"],
  };

  return palettes[enemy.type] || [getEnemyColor(enemy)];
}

// ==========================================
// PIXEL PARTICLES
// ==========================================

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

// ==========================================
// PROJECTILE
// ==========================================

function shootProjectile() {
  if (window.attackCooldown > 0) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const dir = directions[player.direction];

  if (!dir) return;

  projectiles.push({
    x: player.x,
    y: player.y,
    vx: dir.x * 3,
    vy: dir.y * 3,
    life: 55,
  });

  window.attackCooldown = 18;
}

// ==========================================
// HIT EFFECT
// ==========================================

function createHitEffect(enemy, projectile) {
  const color = getEnemyColor(enemy);

  hitEffects.push({
    x: enemy.x,
    y: enemy.y,
    life: 22,
    maxLife: 22,
    particles: createPixelParticles(enemy.x, enemy.y, color, 18, 1.2),
  });

  enemy.hitFlash = 12;
  enemy.hitShake = 10;

  enemy.hitVX = projectile.vx * 0.65;
  enemy.hitVY = projectile.vy * 0.65;
}

// ==========================================
// DIGITAL DEATH EFFECT
// ==========================================

function createDeathEffect(enemy) {
  const colors = getEnemyPalette(enemy);

  const pieces = [];
  const pieceCount = 56;

  for (let i = 0; i < pieceCount; i++) {
    const horizontal = Math.random() < 0.65;

    const direction = Math.random() < 0.5 ? -1 : 1;

    const speed = 0.3 + Math.random() * 1.3;

    const sizeRoll = Math.random();

    const size = sizeRoll < 0.65 ? 1 : sizeRoll < 0.92 ? 2 : 3;

    pieces.push({
      x: enemy.x + (Math.random() - 0.5) * 14,
      y: enemy.y + (Math.random() - 0.5) * 14,

      vx: horizontal ? direction * speed : 0,
      vy: horizontal ? 0 : direction * speed,

      size,

      color: colors[Math.floor(Math.random() * colors.length)],

      life: 55 + Math.random() * 35,
      maxLife: 90,

      glitchTimer: 2 + Math.random() * 7,

      glitchOffset: 0,

      trail: [],
    });
  }

  deathEffects.push({
    x: enemy.x,
    y: enemy.y,

    life: 90,
    maxLife: 90,

    pieces,

    glitchSlices: Array.from({ length: 10 }, () => ({
      offset: (Math.random() - 0.5) * 25,
      y: (Math.random() - 0.5) * 16,
      width: 3 + Math.random() * 12,
      height: 1 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    })),
  });

  enemy.active = false;
}

// ==========================================
// BLAST EFFECT
// ==========================================

function createBlastEffect(
  x,
  y,
  particleCount = 24,
  maxRadius = 25,
  duration = 22,
) {
  const colors = ["#00eaff", "#ff35d3", "#ffffff"];

  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    const angle =
      (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.35;

    const speed = 1.1 + Math.random() * 2.8;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() > 0.5 ? 2 : 1,
      color: colors[i % colors.length],
      life: duration,
      maxLife: duration,
    });
  }

  blastEffects.push({
    x,
    y,
    radius: 2,
    maxRadius,
    life: duration,
    maxLife: duration,
    particles,
  });
}

function updateBlastEffects() {
  for (let i = blastEffects.length - 1; i >= 0; i--) {
    const blast = blastEffects[i];

    blast.life--;

    const progress = 1 - blast.life / blast.maxLife;

    blast.radius = 2 + progress * blast.maxRadius;

    for (const particle of blast.particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;

      particle.vx *= 0.96;
      particle.vy *= 0.96;

      particle.life--;
    }

    blast.particles = blast.particles.filter((particle) => particle.life > 0);

    if (blast.life <= 0) {
      blastEffects.splice(i, 1);
    }
  }
}

// ==========================================
// PARTICLE UPDATE
// ==========================================

function updateParticles(particles, drag = 0.97) {
  if (!Array.isArray(particles)) return [];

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

// ==========================================
// UPDATE DIGITAL DEATH
// ==========================================

function updateDeathEffects() {
  for (let i = deathEffects.length - 1; i >= 0; i--) {
    const effect = deathEffects[i];

    effect.life--;

    for (const piece of effect.pieces) {
      // DIGITAL TRAIL
      piece.trail.push({
        x: piece.x,
        y: piece.y,
        life: 8,
      });

      if (piece.trail.length > 6) {
        piece.trail.shift();
      }

      for (const trail of piece.trail) {
        trail.life--;
      }

      piece.trail = piece.trail.filter((trail) => trail.life > 0);

      // MOVEMENT
      piece.x += piece.vx;
      piece.y += piece.vy;

      // SIGNAL GLITCH
      piece.glitchTimer--;

      if (piece.glitchTimer <= 0) {
        const displacement = (Math.random() - 0.5) * 7;

        if (piece.vx !== 0) {
          piece.y += displacement;
        } else {
          piece.x += displacement;
        }

        piece.glitchTimer = 3 + Math.random() * 7;
      }

      // DIGITAL DECELERATION
      piece.vx *= 0.985;
      piece.vy *= 0.985;

      piece.life--;
    }

    effect.pieces = effect.pieces.filter((piece) => piece.life > 0);

    if (effect.life <= 0 || effect.pieces.length === 0) {
      deathEffects.splice(i, 1);
    }
  }
}

// ==========================================
// COMBAT UPDATE
// ==========================================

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

    // ENEMY COLLISION
    for (const enemy of viruses) {
      if (!enemy.active) continue;

      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;

      if (Math.hypot(dx, dy) < 9) {
        enemy.health -= boltDamage;

        createHitEffect(enemy, p);

        projectiles.splice(i, 1);

        if (enemy.health <= 0) {
          console.log("ENEMY DEFEATED:", enemy.type);
          createDeathEffect(enemy);
        }

        break;
      }
    }
  }

  // PROJECTILE TRAILS
  for (let i = projectileTrails.length - 1; i >= 0; i--) {
    projectileTrails[i].life--;

    if (projectileTrails[i].life <= 0) {
      projectileTrails.splice(i, 1);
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

  // DIGITAL DEATH
  updateDeathEffects();

  // ORIGINAL EXPLOSIONS
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].life--;

    if (explosions[i].life <= 0) {
      explosions.splice(i, 1);
    }
  }

  // BLAST EFFECTS
  updateBlastEffects();
}

// ==========================================
// DRAW DIGITAL DEATH
// ==========================================

function drawDyingEnemy(ctx, effect, cameraX, cameraY) {
  const progress = effect.life / effect.maxLife;

  // GLITCH SLICES
  if (effect.life > 12) {
    ctx.save();

    ctx.globalAlpha = progress * 0.75;

    for (let i = 0; i < effect.glitchSlices.length; i++) {
      const slice = effect.glitchSlices[i];

      ctx.fillStyle = slice.color;

      const flicker = Math.random() * 3;

      ctx.fillRect(
        effect.x - cameraX + slice.offset + flicker,
        effect.y - cameraY + slice.y,
        slice.width,
        slice.height,
      );
    }

    ctx.restore();
  }

  // PIXEL FRAGMENTS
  for (const piece of effect.pieces) {
    const alpha = Math.max(0, Math.min(1, piece.life / piece.maxLife));

    ctx.save();

    // DIGITAL TRAILS
    for (const trail of piece.trail) {
      ctx.globalAlpha = alpha * (trail.life / 8) * 0.35;

      ctx.fillStyle = piece.color;

      ctx.fillRect(
        Math.round(trail.x - cameraX),
        Math.round(trail.y - cameraY),
        piece.size,
        piece.size,
      );
    }

    // MAIN PIXEL
    ctx.globalAlpha = alpha;

    ctx.fillStyle = piece.color;

    ctx.fillRect(
      Math.round(piece.x - cameraX),
      Math.round(piece.y - cameraY),
      piece.size,
      piece.size,
    );

    ctx.restore();
  }
}

// ==========================================
// DRAW PARTICLES
// ==========================================

function drawParticles(ctx, particles, cameraX, cameraY) {
  if (!Array.isArray(particles)) return;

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

// ==========================================
// PROJECTILE TRAILS
// ==========================================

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

// ==========================================
// ENERGY BOLT
// ==========================================

function drawEnergyBolt(ctx, x, y) {
  ctx.save();

  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#00aaff";
  ctx.fillRect(x - 6, y - 6, 13, 13);

  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#087dff";
  ctx.fillRect(x - 4, y - 4, 9, 9);

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#35eaff";
  ctx.fillRect(x - 2, y - 2, 5, 5);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 1, y - 1, 2, 2);

  ctx.restore();
}

// ==========================================
// DRAW BLAST EFFECTS
// ==========================================

function drawBlastEffects(ctx, cameraX, cameraY) {
  for (const blast of blastEffects) {
    const x = Math.round(blast.x - cameraX);
    const y = Math.round(blast.y - cameraY);

    const alpha = Math.max(0, blast.life / blast.maxLife);

    ctx.save();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(x, y, blast.radius, 0, Math.PI * 2);
    ctx.stroke();

    for (const particle of blast.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);

      ctx.fillStyle = particle.color;

      ctx.fillRect(
        Math.round(particle.x - cameraX),
        Math.round(particle.y - cameraY),
        particle.size,
        particle.size,
      );
    }

    ctx.restore();
  }
}

// ==========================================
// MAIN COMBAT DRAW
// ==========================================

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
    const radius = 3 + progress * 7;

    ctx.save();

    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = "#35eaff";
    ctx.lineWidth = 1;

    ctx.strokeRect(x - radius, y - radius, radius * 2, radius * 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 2, y - 2, 4, 4);

    ctx.restore();

    drawParticles(ctx, effect.particles, cameraX, cameraY);
  }

  // DIGITAL DEATH EFFECTS
  for (const effect of deathEffects) {
    drawDyingEnemy(ctx, effect, cameraX, cameraY);
  }

  // ORIGINAL EXPLOSIONS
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

    ctx.restore();
  }

  // BLAST EFFECTS
  drawBlastEffects(ctx, cameraX, cameraY);
}
