const WORLD_WIDTH = 480;
const WORLD_HEIGHT = 320;
const TILE_SIZE = 8;

const dataBits = [
  { x: 65, y: 65, active: true },
  { x: 150, y: 110, active: true },
  { x: 240, y: 65, active: true },
  { x: 350, y: 130, active: true },
  { x: 420, y: 260, active: true },
  { x: 110, y: 250, active: true },
  { x: 280, y: 220, active: true },
];

const glitchBits = [
  { x: 75, y: 90, active: true },
  { x: 180, y: 55, active: true },
  { x: 300, y: 100, active: true },
  { x: 390, y: 190, active: true },
  { x: 250, y: 270, active: true },
  { x: 100, y: 240, active: true },
];

const servers = [
  { x: 25, y: 25, w: 32, h: 24 },
  { x: 400, y: 35, w: 40, h: 24 },
  { x: 35, y: 270, w: 40, h: 24 },
  { x: 390, y: 270, w: 40, h: 24 },
];

let worldTime = 0;

let ambientParticles = [];

let glitchEffect = {
  active: false,
  timer: 0,
  duration: 0,
  slices: [],
};

function drawWorld(ctx, cameraX, cameraY) {
  // Background
  ctx.fillStyle = currentZone === "server" ? "#080f20" : "#160b20";

  ctx.fillRect(0, 0, 240, 160);

  // Digital grid
  ctx.strokeStyle = currentZone === "server" ? "#102b42" : "#422044";
  ctx.lineWidth = 0.5;

  for (let x = 0; x < WORLD_WIDTH; x += TILE_SIZE) {
    const sx = x - cameraX;

    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, 160);
    ctx.stroke();
  }

  for (let y = 0; y < WORLD_HEIGHT; y += TILE_SIZE) {
    const sy = y - cameraY;

    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(240, sy);
    ctx.stroke();
  }

  // Decorative network nodes
  for (let x = 20; x < WORLD_WIDTH; x += 80) {
    for (let y = 20; y < WORLD_HEIGHT; y += 80) {
      const sx = x - cameraX;
      const sy = y - cameraY;

      if (sx < 0 || sx > 240 || sy < 0 || sy > 160) {
        continue;
      }

      ctx.fillStyle = currentZone === "server" ? "#176080" : "#a52c70";
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  // Server structures
  for (const server of servers) {
    const x = server.x - cameraX;
    const y = server.y - cameraY;

    ctx.fillStyle = currentZone === "server" ? "#142a40" : "#351a40";
    ctx.fillRect(x, y, server.w, server.h);

    ctx.strokeStyle = "#27708e";
    ctx.strokeRect(x, y, server.w, server.h);

    // Animated server lights
    for (let i = 0; i < 3; i++) {
      const pulse = Math.sin(worldTime * 3 + i) > 0;

      ctx.fillStyle = pulse ? "#36eaff" : "#17465f";

      ctx.fillRect(x + 5, y + 5 + i * 5, 3, 2);
    }

    // Server energy indicator
    const energy = Math.sin(worldTime * 2) * 0.5 + 0.5;

    ctx.fillStyle = `rgba(54, 234, 255, ${energy})`;

    ctx.fillRect(x + 14, y + server.h - 5, server.w - 18, 2);
  }

  // DATA COLLECTIBLES
  if (currentZone === "server") {
    for (const bit of dataBits) {
      if (!bit.active) continue;

      const x = Math.round(bit.x - cameraX);
      const y = Math.round(bit.y - cameraY);

      ctx.fillStyle = "rgba(0, 220, 255, 0.2)";
      ctx.fillRect(x - 3, y - 3, 7, 7);

      ctx.fillStyle = "#44eaff";
      ctx.fillRect(x - 1, y - 2, 3, 5);
      ctx.fillRect(x - 2, y - 1, 5, 3);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // GLITCH FRAGMENTS
  if (currentZone === "glitch") {
    for (const bit of glitchBits) {
      if (!bit.active) continue;

      const x = Math.round(bit.x - cameraX);
      const floatY = Math.sin(worldTime * 3 + bit.x) * 2;
      const y = Math.round(bit.y - cameraY + floatY);

      const time = Date.now();
      const flicker = 0.7 + Math.sin(time * 0.012 + bit.x) * 0.3;
      const glitchShift = Math.sin(time * 0.025 + bit.y) > 0.85;

      ctx.save();
      ctx.globalAlpha = flicker;

      // Magenta glow
      ctx.fillStyle = "rgba(255, 0, 150, 0.18)";
      ctx.fillRect(x - 6, y - 6, 13, 13);

      // Cyan glitch shadow
      ctx.fillStyle = "#00eaff";
      ctx.fillRect(x - 4, y - 2, 3, 5);

      // Main diamond
      ctx.fillStyle = "#ff315f";
      ctx.fillRect(x - 1, y - 3, 3, 7);
      ctx.fillRect(x - 3, y - 1, 7, 3);

      // Diamond edges
      ctx.fillStyle = "#ff00aa";
      ctx.fillRect(x - 1, y - 4, 3, 1);
      ctx.fillRect(x - 1, y + 4, 3, 1);
      ctx.fillRect(x - 4, y - 1, 1, 3);
      ctx.fillRect(x + 4, y - 1, 1, 3);

      // Bright center
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y, 1, 1);

      // Random glitch displacement
      if (glitchShift) {
        ctx.fillStyle = "#ff00aa";
        ctx.fillRect(x + 4, y - 3, 5, 1);

        ctx.fillStyle = "#00eaff";
        ctx.fillRect(x - 7, y + 2, 5, 1);
      }

      ctx.restore();
    }
  }
}

function initializeWorldEffects() {
  ambientParticles = [];

  for (let i = 0; i < 65; i++) {
    ambientParticles.push({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      speed: Math.random() * 0.35 + 0.15,
      size: Math.random() > 0.5 ? 2 : 1,
      opacity: Math.random() * 0.5 + 0.5,
    });
  }

  glitchEffect.active = false;
  glitchEffect.timer = 0;
  glitchEffect.duration = 0;
  glitchEffect.slices = [];

  // Glitch pertama muncul setelah 8-14 detik
  glitchCountdown = 480 + Math.random() * 360;
}

function updateWorldEffects() {
  worldTime += 0.03;

  // Ambient particles
  for (const particle of ambientParticles) {
    particle.y -= particle.speed;

    if (particle.y < 0) {
      particle.y = WORLD_HEIGHT;
      particle.x = Math.random() * WORLD_WIDTH;
    }
  }

  // Random glitch interval
  if (!glitchEffect.active) {
    glitchCountdown--;

    if (glitchCountdown <= 0) {
      glitchEffect.active = true;
      glitchEffect.timer = 0;

      // Durasi sekitar 0.08-0.13 detik
      glitchEffect.duration = 5 + Math.floor(Math.random() * 4);

      glitchEffect.slices = [];

      const sliceCount = 2 + Math.floor(Math.random() * 3);

      for (let i = 0; i < sliceCount; i++) {
        glitchEffect.slices.push({
          y: Math.random() * 150,
          width: 20 + Math.random() * 100,
          offset: Math.random() * 6 - 3,
          height: Math.random() > 0.5 ? 1 : 2,
        });
      }
    }
  } else {
    glitchEffect.timer++;

    if (glitchEffect.timer >= glitchEffect.duration) {
      glitchEffect.active = false;
      glitchEffect.slices = [];

      // Jeda 10-20 detik sebelum glitch berikutnya
      glitchCountdown = 600 + Math.random() * 600;
    }
  }
}

function drawWorldEffects(ctx, cameraX, cameraY) {
  // Ambient particles
  for (const particle of ambientParticles) {
    const x = Math.floor(particle.x - cameraX);
    const y = Math.floor(particle.y - cameraY);

    if (x < 0 || x > 240 || y < 0 || y > 160) {
      continue;
    }

    ctx.fillStyle = `rgba(54, 234, 255, ${particle.opacity})`;
    ctx.fillRect(x, y, particle.size, particle.size);
  }

  // Digital glitch
  if (glitchEffect.active) {
    const progress = glitchEffect.timer / glitchEffect.duration;

    const opacity = Math.sin(progress * Math.PI);

    for (const slice of glitchEffect.slices) {
      const y = Math.floor(slice.y);
      const offset = Math.floor(slice.offset);

      // RED distortion
      ctx.fillStyle = `rgba(255, 35, 75, ${opacity * 0.85})`;

      ctx.fillRect(offset - 3, y + 2, slice.width * 0.75, slice.height + 1);

      // CYAN distortion
      ctx.fillStyle = `rgba(0, 220, 255, ${opacity * 0.65})`;

      ctx.fillRect(offset + 3, y, slice.width, slice.height);

      // Bright red signal interruption
      if (glitchEffect.timer % 2 === 0) {
        ctx.fillStyle = `rgba(255, 55, 85, ${opacity})`;

        ctx.fillRect(offset + slice.width * 0.3, y - 2, 8, 2);
      }

      // White digital noise
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.4})`;

      ctx.fillRect(offset + slice.width * 0.6, y + 3, 3, 1);
    }
  }
}
