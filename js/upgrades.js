const basePlayerSpeed = player.speed;

let speedLevel = 0;
let boltLevel = 0;
let energyLevel = 0;

let boltDamage = 1;
let maxEnergy = 100;

const upgradeCosts = {
  speed: 5,
  bolt: 3,
  energy: 6,
};

function updateUpgradeUI() {
  document.getElementById("upgradeData").textContent = totalData;

  document.getElementById("speedLevel").textContent = speedLevel;
  document.getElementById("boltLevel").textContent = boltLevel;
  document.getElementById("energyLevel").textContent = energyLevel;
}

function buyUpgrade(type) {
  const cost = upgradeCosts[type];

  if (totalData < cost) {
    alert("NOT ENOUGH DATA BITS");
    return;
  }

  if (type === "speed") {
    if (speedLevel >= 5) return;

    speedLevel++;

    player.speed = basePlayerSpeed + speedLevel * 0.25;
  }

  if (type === "bolt") {
    if (boltLevel >= 5) return;

    boltLevel++;

    boltDamage = 1 + boltLevel;
  }

  if (type === "energy") {
    if (energyLevel >= 5) return;

    energyLevel++;

    maxEnergy = 100 + energyLevel * 25;

    energy = Math.min(maxEnergy, energy + 25);
  }

  totalData -= cost;

  document.getElementById("dataCounter").textContent = totalData;
  document.getElementById("energyCounter").textContent = energy;

  updateUpgradeUI();
}

function openUpgradePanel() {
  updateUpgradeUI();

  document.getElementById("upgradePanel").classList.remove("hidden");
}

function closeUpgradePanel() {
  document.getElementById("upgradePanel").classList.add("hidden");
}
