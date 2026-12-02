const systemTerminal = {
  x: 160,
  y: 80,
  range: 20,
  active: false,
};

let terminalNearby = false;

function updateTerminal() {
  const dx = player.x - systemTerminal.x;
  const dy = player.y - systemTerminal.y;

  const distance = Math.sqrt(dx * dx + dy * dy);

  terminalNearby = distance < systemTerminal.range;

  const button = document.getElementById("interactButton");

  if (!button) {
    console.error("ERROR: interactButton tidak ditemukan");
    return;
  }

  button.classList.toggle("hidden", !terminalNearby);
}

function drawTerminal(ctx, cameraX, cameraY) {
  const x = Math.round(systemTerminal.x - cameraX);
  const y = Math.round(systemTerminal.y - cameraY);

  // Terminal base
  ctx.fillStyle = "#14243b";
  ctx.fillRect(x - 7, y - 5, 15, 12);

  // Screen
  ctx.fillStyle = "#123e55";
  ctx.fillRect(x - 5, y - 4, 11, 7);

  // Screen glow
  ctx.fillStyle = "#35eaff";
  ctx.fillRect(x - 3, y - 2, 7, 1);
  ctx.fillRect(x - 3, y, 5, 1);

  // Terminal stand
  ctx.fillStyle = "#536b85";
  ctx.fillRect(x - 2, y + 7, 5, 2);
  ctx.fillRect(x - 5, y + 9, 11, 2);

  // Indicator
  ctx.fillStyle = "#4dffb5";
  ctx.fillRect(x + 5, y - 5, 2, 2);
}

function interactTerminal() {
  if (!terminalNearby) return;

  systemTerminal.active = true;

  document.getElementById("terminalPanel").classList.remove("hidden");

  document.getElementById("terminalOutput").textContent =
    "CONNECTION ESTABLISHED.\nSERVER CORE TERMINAL ONLINE.\nTYPE HELP TO VIEW COMMANDS.";
}

function closeTerminal() {
  systemTerminal.active = false;

  document.getElementById("terminalPanel").classList.add("hidden");
}

function runTerminalCommand() {
  const commandInput = document.getElementById("terminalCommand");

  const output = document.getElementById("terminalOutput");

  const command = commandInput.value.trim().toUpperCase();

  let response = "";

  switch (command) {
    case "HELP":
      response = "AVAILABLE COMMANDS:\n\nHELP\nSTATUS\nSCAN\nARCHIVE\nABOUT";
      break;

    case "STATUS":
      response =
        "SERVER: SERVER CORE\nSTATUS: ONLINE\nENERGY: " +
        energy +
        "%\nDATA BITS: " +
        totalData;
      break;

    case "SCAN":
      response =
        "ENVIRONMENT SCAN COMPLETE.\n\n" +
        "VIRUS: " +
        viruses.filter((v) => v.active && v.type === "virus").length +
        "\nGLITCH: " +
        viruses.filter((v) => v.active && v.type === "glitch").length +
        "\nMALWARE: " +
        viruses.filter((v) => v.active && v.type === "malware").length;
      break;

    case "ARCHIVE":
      closeTerminal();
      openArchive();
      return;

    case "ABOUT":
      response =
        "BYTE: A DIGITAL UNIVERSE\n\n" +
        "A DIGITAL ENTITY EXPLORING THE NETWORK.\n" +
        "CURRENT LOCATION: SERVER CORE.";
      break;

    default:
      response =
        "UNKNOWN COMMAND: " +
        command +
        "\nTYPE HELP TO VIEW AVAILABLE COMMANDS.";
  }

  output.textContent = response;

  commandInput.value = "";
}

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "e" && !systemTerminal.active) {
    interactTerminal();
  }

  if (e.key === "Escape" && systemTerminal.active) {
    closeTerminal();
  }
});
