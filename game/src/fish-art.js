// Drawing each species so it reads as itself: body shape, pattern, fins.
// A fish is drawn facing left, centred on (x, y), `len` pixels nose to tail.

export function drawFish(ctx, species, x, y, len, facing = -1, wiggle = 0, alpha = 1) {
  const art = species.art;
  const h = len * art.shape;
  const sway = Math.sin(wiggle) * len * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha;

  // Tail fin, beating against the body sway.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.34, 0);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.85 + sway, len * 0.58, -h * 0.78 + sway);
  ctx.quadraticCurveTo(len * 0.5, sway * 0.4, len * 0.58, h * 0.78 + sway);
  ctx.quadraticCurveTo(len * 0.52, h * 0.85 + sway, len * 0.34, 0);
  ctx.fill();

  // Body: pointed nose, deep middle, narrow wrist before the tail.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, art.body);
  grad.addColorStop(0.62, art.body);
  grad.addColorStop(1, art.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.34, -h * 0.52, -len * 0.05, -h * 0.5);
  ctx.quadraticCurveTo(len * 0.26, -h * 0.42, len * 0.38, -h * 0.1);
  ctx.lineTo(len * 0.38, h * 0.1);
  ctx.quadraticCurveTo(len * 0.26, h * 0.42, -len * 0.05, h * 0.5);
  ctx.quadraticCurveTo(-len * 0.34, h * 0.52, -len * 0.5, 0);
  ctx.fill();

  ctx.save();
  ctx.clip();
  drawPattern(ctx, species, len, h, sway);
  ctx.restore();

  // Dorsal and pectoral fins.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -h * 0.46);
  ctx.quadraticCurveTo(len * 0.1, -h * 0.95, len * 0.3, -h * 0.38);
  ctx.quadraticCurveTo(len * 0.08, -h * 0.34, -len * 0.08, -h * 0.46);
  ctx.fill();
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(-len * 0.22, h * 0.18);
  ctx.quadraticCurveTo(-len * 0.05, h * 0.62 + sway * 0.5, len * 0.08, h * 0.5);
  ctx.quadraticCurveTo(-len * 0.08, h * 0.28, -len * 0.22, h * 0.18);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Gill curve, mouth and eye.
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath();
  ctx.arc(-len * 0.26, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, h * 0.04);
  ctx.quadraticCurveTo(-len * 0.44, h * 0.12, -len * 0.38, h * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#101820';
  ctx.beginPath();
  ctx.arc(-len * 0.36, -h * 0.14, Math.max(2, len * 0.032), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(-len * 0.37, -h * 0.17, Math.max(0.8, len * 0.012), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPattern(ctx, species, len, h, sway) {
  const art = species.art;
  ctx.fillStyle = art.fin;
  switch (art.pattern) {
    case 'bars':
      ctx.globalAlpha *= 0.55;
      for (let i = 0; i < 5; i++) {
        const bx = -len * 0.2 + i * len * 0.13;
        ctx.fillRect(bx, -h * 0.55, len * 0.055, h * 1.1);
      }
      break;
    case 'stripe':
      ctx.globalAlpha *= 0.8;
      ctx.fillRect(-len * 0.5, -h * 0.07, len, h * 0.16);
      break;
    case 'spots':
      ctx.fillStyle = 'rgba(30,40,55,0.55)';
      for (let i = 0; i < 26; i++) {
        const px = -len * 0.42 + ((i * 37) % 80) / 80 * len * 0.78;
        const py = -h * 0.4 + ((i * 53) % 70) / 70 * h * 0.75;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.2, len * 0.016), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(196,90,110,0.5)';
      ctx.fillRect(-len * 0.5, -h * 0.05, len, h * 0.13);
      break;
    case 'scales':
      ctx.strokeStyle = 'rgba(120,80,20,0.4)';
      ctx.lineWidth = Math.max(1, len * 0.01);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 7; col++) {
          ctx.beginPath();
          ctx.arc(-len * 0.36 + col * len * 0.11 + (row % 2) * len * 0.05, -h * 0.32 + row * h * 0.2, len * 0.055, 0.15, Math.PI - 0.15);
          ctx.stroke();
        }
      }
      break;
    case 'speckle':
      ctx.fillStyle = 'rgba(70,95,90,0.5)';
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.4 + ((i * 29) % 75) / 75 * len * 0.75, -h * 0.35 + ((i * 41) % 60) / 60 * h * 0.6, Math.max(1, len * 0.013), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'patches':
      ctx.fillStyle = '#e08a3c';
      blob(ctx, -len * 0.3, -h * 0.18, len * 0.13, h * 0.3);
      blob(ctx, len * 0.02, h * 0.12, len * 0.16, h * 0.34);
      blob(ctx, len * 0.26, -h * 0.22, len * 0.1, h * 0.26);
      ctx.fillStyle = '#c4503c';
      blob(ctx, -len * 0.08, -h * 0.3, len * 0.08, h * 0.2);
      break;
    case 'lantern':
      // The pike carries a row of glowing lures down its flank.
      for (let i = 0; i < 6; i++) {
        const lx = -len * 0.32 + i * len * 0.13;
        const glow = ctx.createRadialGradient(lx, 0, 0, lx, 0, len * 0.09);
        glow.addColorStop(0, 'rgba(255,214,110,0.95)');
        glow.addColorStop(1, 'rgba(255,214,110,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, 0, len * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(20,50,42,0.45)';
      ctx.fillRect(-len * 0.5, -h * 0.5, len, h * 0.3);
      break;
    case 'plates':
      ctx.fillStyle = 'rgba(70,90,105,0.75)';
      for (let i = 0; i < 7; i++) {
        const px = -len * 0.34 + i * len * 0.11;
        ctx.beginPath();
        ctx.moveTo(px, -h * 0.34);
        ctx.lineTo(px + len * 0.045, -h * 0.08);
        ctx.lineTo(px, h * 0.18);
        ctx.lineTo(px - len * 0.045, -h * 0.08);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'whiskers':
      ctx.strokeStyle = 'rgba(230,225,240,0.8)';
      ctx.lineWidth = Math.max(1.2, len * 0.012);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-len * 0.47, h * 0.08 * s);
        ctx.quadraticCurveTo(-len * 0.62, h * 0.3 * s + sway * 0.3, -len * 0.7, h * 0.16 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-len * 0.45, h * 0.16 * s);
        ctx.quadraticCurveTo(-len * 0.58, h * 0.45 * s, -len * 0.64, h * 0.38 * s);
        ctx.stroke();
      }
      break;
    default:
      break;
  }
}

function blob(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

// A plain dark silhouette for fish still under the surface.
export function drawFishShadow(ctx, x, y, len, facing, wiggle, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0a2438';
  const h = len * 0.36;
  const sway = Math.sin(wiggle) * len * 0.05;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.55, len * 0.34, -h * 0.12);
  ctx.lineTo(len * 0.56, -h * 0.8 + sway);
  ctx.lineTo(len * 0.48, sway * 0.3);
  ctx.lineTo(len * 0.56, h * 0.8 + sway);
  ctx.lineTo(len * 0.34, h * 0.12);
  ctx.quadraticCurveTo(-len * 0.1, h * 0.55, -len * 0.5, 0);
  ctx.fill();
  ctx.restore();
}
