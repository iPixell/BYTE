const canvas = document.getElementById("background");
const bgCtx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  particles = [];

  for (let i = 0; i < 65; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 0.4 + 0.1,
      opacity: Math.random() * 0.7 + 0.2,
    });
  }
}

function drawBackground() {
  bgCtx.clearRect(0, 0, canvas.width, canvas.height);

  for (const p of particles) {
    bgCtx.fillStyle = `rgba(48, 205, 255, ${p.opacity})`;

    bgCtx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);

    p.y -= p.speed;

    if (p.y < 0) {
      p.y = canvas.height;
      p.x = Math.random() * canvas.width;
    }
  }

  requestAnimationFrame(drawBackground);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawBackground();

// MAIN MENU
const startButton = document.getElementById("startButton");
const archiveButton = document.getElementById("archiveButton");

startButton.addEventListener("click", () => {
  console.log("START GAME CLICKED");
  startGame();
});

archiveButton.addEventListener("click", () => {
  console.log("DATA ARCHIVE CLICKED");
  openArchive();
});

// UPGRADE CONTROLS
document
  .getElementById("upgradeButton")
  .addEventListener("click", openUpgradePanel);

document
  .getElementById("closeUpgradeButton")
  .addEventListener("click", closeUpgradePanel);

// DATA ARCHIVE

function openArchive() {
  document.getElementById("archivePanel").classList.remove("hidden");
}

function closeArchive() {
  document.getElementById("archivePanel").classList.add("hidden");
}

document.getElementById("archiveButton").addEventListener("click", openArchive);

document
  .getElementById("closeArchiveButton")
  .addEventListener("click", closeArchive);

// TERMINAL CONTROLS

document
  .getElementById("interactButton")
  .addEventListener("click", interactTerminal);

document
  .getElementById("closeTerminalButton")
  .addEventListener("click", closeTerminal);

document
  .getElementById("runCommandButton")
  .addEventListener("click", runTerminalCommand);

document.getElementById("terminalCommand").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    runTerminalCommand();
  }
});

// NETWORK CONTROLS

document
  .getElementById("connectButton")
  .addEventListener("click", openNetworkPanel);

document
  .getElementById("confirmConnectButton")
  .addEventListener("click", startNetworkPuzzle);

document
  .getElementById("closePuzzleButton")
  .addEventListener("click", closeNetworkPuzzle);

document
  .getElementById("closeNetworkButton")
  .addEventListener("click", closeNetworkPanel);
