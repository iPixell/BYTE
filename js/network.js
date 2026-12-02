const networkNodes = [
  { x: 120, y: 40, connected: false },
  { x: 320, y: 80, connected: false },
  { x: 200, y: 180, connected: false },
  { x: 360, y: 230, connected: false },
];

let nearbyNetworkNode = null;
let selectedNetworkNode = null;

function drawNetworkNodes(ctx, cameraX, cameraY) {
  for (const node of networkNodes) {
    const x = node.x - cameraX;
    const y = node.y - cameraY;

    ctx.fillStyle = node.connected
      ? "rgba(50, 255, 150, 0.2)"
      : "rgba(0, 220, 255, 0.2)";

    ctx.fillRect(x - 5, y - 5, 10, 10);

    ctx.fillStyle = node.connected ? "#50ff96" : "#36eaff";
    ctx.fillRect(x - 2, y - 2, 5, 5);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, 1, 1);
  }
}

function updateNetworkInteraction() {
  nearbyNetworkNode = null;

  for (const node of networkNodes) {
    if (node.connected) continue;

    const dx = player.x - node.x;
    const dy = player.y - node.y;

    if (Math.sqrt(dx * dx + dy * dy) < 18) {
      nearbyNetworkNode = node;
      break;
    }
  }

  const connectButton = document.getElementById("connectButton");

  if (connectButton) {
    connectButton.classList.toggle(
      "hidden",
      nearbyNetworkNode === null ||
        !document.getElementById("networkPanel").classList.contains("hidden") ||
        !document.getElementById("puzzlePanel").classList.contains("hidden"),
    );
  }
}

function openNetworkPanel() {
  if (!nearbyNetworkNode) return;
  if (nearbyNetworkNode.connected) return;

  selectedNetworkNode = nearbyNetworkNode;

  document.getElementById("networkPanel").classList.remove("hidden");

  document.getElementById("nodeStatus").textContent = "OFFLINE";

  const button = document.getElementById("confirmConnectButton");

  button.disabled = false;
  button.textContent = "ESTABLISH CONNECTION";
}

function closeNetworkPanel() {
  document.getElementById("networkPanel").classList.add("hidden");

  selectedNetworkNode = null;
}

function closeNetworkPanel() {
  document.getElementById("networkPanel").classList.add("hidden");
}

// Hanya dipanggil setelah puzzle berhasil
function connectNetworkNode(node) {
  if (!node || node.connected) return;

  node.connected = true;

  document.getElementById("connectButton").classList.add("hidden");
}
