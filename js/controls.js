const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  attack: false,
};

// Keyboard controls
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();

  if (key === "w" || key === "arrowup") input.up = true;
  if (key === "s" || key === "arrowdown") input.down = true;
  if (key === "a" || key === "arrowleft") input.left = true;
  if (key === "d" || key === "arrowright") input.right = true;

  if (key === " ") {
    e.preventDefault();
    input.attack = true;
  }
});

window.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();

  if (key === "w" || key === "arrowup") input.up = false;
  if (key === "s" || key === "arrowdown") input.down = false;
  if (key === "a" || key === "arrowleft") input.left = false;
  if (key === "d" || key === "arrowright") input.right = false;

  if (key === " ") input.attack = false;
});

// Mobile movement
document.querySelectorAll(".control-btn").forEach((button) => {
  const direction = button.dataset.dir;

  button.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    input[direction] = true;
  });

  function release() {
    input[direction] = false;
  }

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("pointerleave", release);
});

// Mobile attack
const attackButton = document.getElementById("attackButton");

attackButton.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  input.attack = true;
});

function releaseAttack() {
  input.attack = false;
}

attackButton.addEventListener("pointerup", releaseAttack);
attackButton.addEventListener("pointercancel", releaseAttack);
attackButton.addEventListener("lostpointercapture", releaseAttack);
attackButton.addEventListener("pointerleave", releaseAttack);

window.addEventListener("blur", () => {
  Object.keys(input).forEach((key) => {
    input[key] = false;
  });
});
