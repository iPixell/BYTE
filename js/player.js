const player = {
  x: 120,
  y: 80,
  size: 9,
  speed: 1.5,
  direction: "down",
  animation: 0,
};

// Pixel sprite BYTE
const byteSprite = [
  "00111100",
  "01111110",
  "11011011",
  "11111111",
  "11111111",
  "01111110",
  "00111100",
  "00011000",
];

function drawPlayer(ctx, screenX, screenY) {
  player.animation += 0.08;

  const bounce = Math.sin(player.animation) * 0.7;

  const x = Math.round(screenX);
  const y = Math.round(screenY + bounce);

  // Outer glow
  ctx.fillStyle = "rgba(0, 210, 255, 0.12)";
  ctx.fillRect(x - 3, y - 3, 14, 14);

  // Character pixels
  for (let row = 0; row < byteSprite.length; row++) {
    for (let col = 0; col < byteSprite[row].length; col++) {
      if (byteSprite[row][col] === "1") {
        ctx.fillStyle = "#27dfff";

        ctx.fillRect(x + col - 4, y + row - 4, 1, 1);
      }
    }
  }

  // Bright center
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 1, y - 1, 2, 2);

  // Eyes
  ctx.fillStyle = "#07182b";
  ctx.fillRect(x - 2, y - 2, 1, 1);
  ctx.fillRect(x + 1, y - 2, 1, 1);
}
