let currentZone = "server";

const zonePortals = {
  server: {
    x: 450,
    y: 160,
  },
  glitch: {
    x: 30,
    y: 160,
  },
};

function updateZoneInteraction() {
  const portal = zonePortals[currentZone];

  const dx = player.x - portal.x;
  const dy = player.y - portal.y;

  const distance = Math.sqrt(dx * dx + dy * dy);

  const button = document.getElementById("zoneButton");

  if (!button) return;

  button.textContent =
    currentZone === "server" ? "ENTER GLITCH ZONE" : "RETURN TO SERVER CORE";

  button.classList.toggle("hidden", distance >= 20);
}

function enterZone() {
  console.log("ZONE BUTTON CLICKED");

  if (currentZone === "server") {
    currentZone = "glitch";

    player.x = 55;
    player.y = 160;

    console.log("ENTERED GLITCH ZONE");
  } else {
    currentZone = "server";

    player.x = 425;
    player.y = 160;

    console.log("RETURNED TO SERVER CORE");
  }

  // Reset movement
  Object.keys(input).forEach((key) => {
    input[key] = false;
  });

  // Update camera
  updateCamera();

  // Reset glitch effect
  glitchEffect.active = false;
  glitchEffect.timer = 0;
  glitchEffect.slices = [];

  glitchCountdown =
    currentZone === "glitch"
      ? 180 + Math.random() * 180
      : 600 + Math.random() * 600;

  // Hide button until player approaches the next portal
  document.getElementById("zoneButton").classList.add("hidden");

  // Update location label
  document.querySelector(".location-label").innerHTML =
    `<span class="status-dot"></span> ${
      currentZone === "glitch"
        ? "GLITCH ZONE / SECTOR 02"
        : "SERVER CORE / SECTOR 01"
    }`;
  updateZoneHUD();
}

function drawZonePortal(ctx, cameraX, cameraY) {
  const portal = zonePortals[currentZone];

  const x = Math.round(portal.x - cameraX);
  const y = Math.round(portal.y - cameraY);

  const pulse = Math.sin(worldTime * 3) * 2;

  const color = currentZone === "server" ? "#35eaff" : "#ff315f";

  // Outer glow
  ctx.fillStyle =
    currentZone === "server"
      ? "rgba(0, 220, 255, 0.12)"
      : "rgba(255, 40, 100, 0.15)";

  ctx.fillRect(x - 12, y - 12, 25, 25);

  // Portal frame
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  ctx.strokeRect(
    x - 7 - pulse * 0.2,
    y - 10 - pulse * 0.2,
    14 + pulse * 0.4,
    20 + pulse * 0.4,
  );

  // Inner energy
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - 6, 4, 12);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 1, y - 2, 2, 4);

  // Portal particles
  if (Math.floor(worldTime * 10) % 2 === 0) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 10, y - 5, 2, 2);
    ctx.fillRect(x + 9, y + 4, 2, 2);
  }
}
