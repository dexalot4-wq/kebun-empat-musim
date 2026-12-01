// How each crop looks at each growth stage, drawn with canvas paths only.
// Every crop keeps its own silhouette and fruit colour at every stage, so the
// beds read at a glance even when the screenshot is shrunk.

/** Draw one crop at `stage` (0 seed, 1 sprout, 2 leafy, 3 flowering, 4 ripe). */
export function drawCrop(ctx, crop, stage, cx, baseY, size, time) {
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) drawSeedMound(ctx, size);
  else if (stage === 1) drawSprout(ctx, crop, size);
  else if (stage === 2) drawLeafyBush(ctx, crop, size, time);
  else if (stage === 3) drawFloweringBush(ctx, crop, size, time);
  else drawRipePlant(ctx, crop, size, time);
  ctx.restore();
}

/** Stage 0: three seeds pressed into a little mound of soil. */
export function drawSeedMound(ctx, size) {
  const s = size / 60;
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.ellipse(0, -2 * s, 20 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe0b2';
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.ellipse(dx * s, -4 * s, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Stage 1: a sprout with two fresh leaves. */
export function drawSprout(ctx, crop, size) {
  const s = size / 60;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2 * s, -12 * s, 0, -20 * s);
  ctx.stroke();
  drawLeaf(ctx, -11 * s, -18 * s, -0.7, 11 * s, crop.leaf);
  drawLeaf(ctx, 11 * s, -18 * s, 0.7, 11 * s, crop.leaf);
}

/** Stage 2: a leafy bush, swaying gently with the time. */
export function drawLeafyBush(ctx, crop, size, time) {
  const sway = Math.sin(time / 900) * 2;
  const s = size / 60;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -18 * s, sway, -30 * s);
  ctx.stroke();
  drawLeaf(ctx, -16 * s + sway, -26 * s, -0.9, 15 * s, crop.leaf);
  drawLeaf(ctx, 16 * s + sway, -26 * s, 0.9, 15 * s, crop.leaf);
  drawLeaf(ctx, -8 * s + sway, -36 * s, -0.5, 13 * s, crop.leaf);
  drawLeaf(ctx, 8 * s + sway, -36 * s, 0.5, 13 * s, crop.leaf);
}

/** Stage 3: the bush in flower, buds in the crop's flower colour. */
export function drawFloweringBush(ctx, crop, size, time) {
  drawLeafyBush(ctx, crop, size, time);
  const s = size / 60;
  ctx.fillStyle = crop.flower;
  for (const [dx, dy] of [[-14, -34], [12, -38], [0, -46]]) {
    ctx.beginPath();
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2;
      ctx.ellipse(
        (dx + Math.cos(angle) * 4) * s, (dy + Math.sin(angle) * 4) * s,
        3.4 * s, 3.4 * s, 0, 0, Math.PI * 2,
      );
    }
    ctx.fill();
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.flower;
  }
}

/** Stage 4: the ripe plant, each crop with its own fruit shape. */
export function drawRipePlant(ctx, crop, size, time) {
  const s = size / 60;
  if (crop.id === 'jagung') {
    drawCornStalk(ctx, crop, s, time);
    return;
  }
  if (crop.id === 'labu') {
    drawPumpkinVine(ctx, crop, s, time);
    return;
  }
  drawLeafyBush(ctx, crop, size, time);
  if (crop.id === 'tomat') drawTomatoes(ctx, crop, s);
  else if (crop.id === 'wortel') drawCarrots(ctx, crop, s);
  else if (crop.id === 'cabai') drawChillies(ctx, crop, s);
  else if (crop.id === 'stroberi') drawStrawberries(ctx, crop, s);
}

/** One leaf: an ellipse rotated around its base point. */
function drawLeaf(ctx, x, y, angle, length, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -length / 2, length * 0.34, length / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ripe tomatoes: three red rounds hanging in the bush. */
function drawTomatoes(ctx, crop, s) {
  ctx.fillStyle = crop.fruit;
  for (const [dx, dy, r] of [[-13, -22, 7], [12, -26, 7.5], [0, -14, 6]]) {
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a80';
    ctx.beginPath();
    ctx.arc((dx - 2) * s, (dy - 2) * s, r * 0.35 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
}

/** Ripe carrots: orange shoulders poking out of the soil under leafy tops. */
function drawCarrots(ctx, crop, s) {
  ctx.fillStyle = crop.fruit;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo((dx - 6) * s, -2 * s);
    ctx.lineTo((dx + 6) * s, -2 * s);
    ctx.lineTo(dx * s, 12 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = crop.leaf;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.ellipse(dx * s, -8 * s, 7 * s, 3 * s, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Ripe chillies: red pods curving down from the branches. */
function drawChillies(ctx, crop, s) {
  ctx.strokeStyle = crop.fruit;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  for (const [dx, dy, bend] of [[-14, -30, -8], [10, -34, 8], [0, -24, -4]]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, dy * s);
    ctx.quadraticCurveTo((dx + bend) * s, (dy + 12) * s, (dx + bend * 1.4) * s, (dy + 20) * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e7d32';
  for (const [dx, dy] of [[-14, -30], [10, -34], [0, -24]]) {
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Ripe strawberries: red hearts with seed dots under the leaves. */
function drawStrawberries(ctx, crop, s) {
  ctx.fillStyle = crop.fruit;
  for (const [dx, dy] of [[-13, -18], [11, -22], [0, -12]]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, (dy - 5) * s);
    ctx.bezierCurveTo((dx - 7) * s, (dy - 1) * s, (dx - 5) * s, (dy + 7) * s, dx * s, (dy + 9) * s);
    ctx.bezierCurveTo((dx + 5) * s, (dy + 7) * s, (dx + 7) * s, (dy - 1) * s, dx * s, (dy - 5) * s);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe082';
  for (const [dx, dy] of [[-13, -18], [11, -22], [0, -12]]) {
    ctx.fillRect((dx - 2) * s, (dy - 1) * s, 1.6 * s, 1.6 * s);
    ctx.fillRect((dx + 1) * s, (dy + 3) * s, 1.6 * s, 1.6 * s);
  }
}

/** Ripe corn: tall stalks with golden cobs wrapped in husk. */
function drawCornStalk(ctx, crop, s, time) {
  const sway = Math.sin(time / 1100) * 2.5;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3.4 * s;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, 0);
    ctx.quadraticCurveTo((dx + sway) * s, -30 * s, (dx + sway * 1.6) * s, -52 * s);
    ctx.stroke();
  }
  drawLeaf(ctx, -20 * s, -30 * s, -1.1, 16 * s, crop.leaf);
  drawLeaf(ctx, 20 * s, -32 * s, 1.1, 16 * s, crop.leaf);
  ctx.fillStyle = crop.fruit;
  for (const dx of [-14, 14]) {
    ctx.save();
    ctx.translate((dx + sway) * s, -30 * s);
    ctx.rotate(0.15);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** A ripe pumpkin: one big orange round resting on the vine. */
function drawPumpkinVine(ctx, crop, s, time) {
  const sway = Math.sin(time / 1000) * 1.5;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -12 * s, sway * 2, -18 * s);
  ctx.stroke();
  drawLeaf(ctx, -18 * s, -14 * s, -0.9, 15 * s, crop.leaf);
  drawLeaf(ctx, 18 * s, -14 * s, 0.9, 15 * s, crop.leaf);
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.ellipse(2 * s, -10 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d84315';
  ctx.lineWidth = 1.6 * s;
  for (const dx of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.ellipse((2 + dx * 0.4) * s, -10 * s, 4 * s, 13 * s, 0, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
  }
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(2 * s, -24 * s);
  ctx.quadraticCurveTo(8 * s, -30 * s, 4 * s, -34 * s);
  ctx.stroke();
}
