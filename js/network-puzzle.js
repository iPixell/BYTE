let puzzleSequence = [];
let playerSequence = [];
let puzzleActive = false;

let currentPuzzleNode = null;

function generatePuzzleSequence() {
  const sequence = [];

  while (sequence.length < 4) {
    const number = Math.floor(Math.random() * 4) + 1;

    if (!sequence.includes(number)) {
      sequence.push(number);
    }
  }

  return sequence;
}

function startNetworkPuzzle() {
  if (!selectedNetworkNode) return;
  if (selectedNetworkNode.connected) return;
  if (puzzleActive) return;

  currentPuzzleNode = selectedNetworkNode;

  puzzleSequence = generatePuzzleSequence();
  playerSequence = [];

  puzzleActive = true;

  document.getElementById("networkPanel").classList.add("hidden");
  document.getElementById("puzzlePanel").classList.remove("hidden");

  document.getElementById("puzzleStatus").textContent = "FOLLOW THE SEQUENCE";

  document.getElementById("puzzleProgress").textContent = "0 / 4";
}

function selectPuzzleNode(number) {
  if (!puzzleActive) return;

  const expected = puzzleSequence[playerSequence.length];

  if (number !== expected) {
    playerSequence = [];

    document.getElementById("puzzleStatus").textContent =
      "WRONG SEQUENCE - TRY AGAIN";

    document.getElementById("puzzleProgress").textContent = "0 / 4";

    return;
  }

  playerSequence.push(number);

  document.getElementById("puzzleProgress").textContent =
    `${playerSequence.length} / 4`;

  if (playerSequence.length === 4) {
    puzzleActive = false;

    // Aktifkan node setelah puzzle berhasil
    connectNetworkNode(currentPuzzleNode);

    currentPuzzleNode = null;

    document.getElementById("puzzleStatus").textContent =
      "CONNECTION ESTABLISHED";

    document.getElementById("puzzleProgress").textContent = "4 / 4";

    setTimeout(() => {
      document.getElementById("puzzlePanel").classList.add("hidden");
    }, 1200);
  }
}

function closeNetworkPuzzle() {
  puzzleActive = false;

  currentPuzzleNode = null;
  playerSequence = [];

  document.getElementById("puzzlePanel").classList.add("hidden");
}
