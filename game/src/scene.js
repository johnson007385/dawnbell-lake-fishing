// Dawnbell Lake — the painted scene: sky, hills, water, dock, angler, line.
// Everything is drawn with canvas paths; there are no image files.

import { SPOTS, TIMES, VIEW } from './config.js';
import { clamp, lerp } from './random.js';
import { drawFish, drawFishShadow } from './fish-art.js';

export function drawScene(ctx, world) {
  const time = TIMES[world.timeIdx];
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake * 0.6);
  }
  drawSky(ctx, world, time);
  drawHills(ctx, world, time);
  drawWater(ctx, world, time);
  drawSpotMarkers(ctx, world);
  drawShadows(ctx, world);
  drawReedsAndLilies(ctx, world, time);
  drawDockAndAngler(ctx, world, time);
  drawLineAndTackle(ctx, world);
  drawParticles(ctx, world);
  ctx.restore();
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,240,190,${world.flash * 0.16})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawSky(ctx, world, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, time.sky[0]);
  grad.addColorStop(0.62, time.sky[1]);
  grad.addColorStop(1, time.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterY + 2);

  if (time.id === 'night' || time.id === 'dusk') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % VIEW.width;
      const y = (i * 97) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(world.t * 1.4 + i));
      ctx.globalAlpha = (time.id === 'night' ? 0.9 : 0.4) * tw;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Sun or moon, with a halo that carries the mood of the hour.
  const sunX = time.id === 'noon' ? 880 : 1010;
  const halo = ctx.createRadialGradient(sunX, time.sunY, 8, sunX, time.sunY, 240);
  halo.addColorStop(0, time.id === 'night' ? 'rgba(210,225,255,0.5)' : 'rgba(255,205,130,0.65)');
  halo.addColorStop(1, 'rgba(255,205,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, time.sunY - 260, 520, 520);
  ctx.fillStyle = time.sun;
  ctx.beginPath();
  ctx.arc(sunX, time.sunY, time.id === 'night' ? 34 : 46, 0, Math.PI * 2);
  ctx.fill();
  if (time.id === 'night') {
    ctx.fillStyle = time.sky[0];
    ctx.beginPath();
    ctx.arc(sunX + 18, time.sunY - 10, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slow clouds, tinted by the hour.
  ctx.fillStyle = time.id === 'night' ? 'rgba(40,60,110,0.55)' : 'rgba(255,244,230,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 311 + world.t * (4 + i)) % 1500) - 120;
    const cy = 56 + (i % 3) * 52;
    cloud(ctx, cx, cy, 54 + (i % 3) * 22);
  }

  // Birds at dawn and dusk.
  if (time.id === 'dawn' || time.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,30,55,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const bx = 240 + i * 92 + Math.sin(world.t * 0.7 + i) * 14;
      const by = 120 + (i % 3) * 30 + Math.cos(world.t + i * 2) * 6;
      const flap = Math.sin(world.t * 7 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.7, y + r * 0.12, r * 0.9, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.75, y + r * 0.1, r, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, world, time) {
  const dark = time.id === 'night' ? '#0d1d38' : time.id === 'noon' ? '#4d8a6b' : '#3a4a72';
  const darker = time.id === 'night' ? '#081426' : time.id === 'noon' ? '#35684e' : '#27355c';
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(220, 268, 470, 356);
  ctx.quadraticCurveTo(700, 300, 930, 368);
  ctx.quadraticCurveTo(1120, 322, 1280, 384);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = darker;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.quadraticCurveTo(150, 338, 360, 398);
  ctx.quadraticCurveTo(640, 356, 900, 412);
  ctx.quadraticCurveTo(1120, 384, 1280, 420);
  ctx.lineTo(1280, VIEW.waterY);
  ctx.closePath();
  ctx.fill();

  // Pine silhouettes along the far shore.
  ctx.fillStyle = darker;
  for (let i = 0; i < 34; i++) {
    const x = 18 + i * 38 + ((i * 53) % 17);
    const base = VIEW.waterY - 6 - ((i * 29) % 26);
    const h = 44 + ((i * 41) % 46);
    pine(ctx, x, base, h);
  }

  // The little chapel whose bell drowned — its tower still watches the lake.
  ctx.fillStyle = time.id === 'noon' ? '#5c5148' : '#1c2440';
  ctx.fillRect(1086, 318, 44, 122);
  ctx.beginPath();
  ctx.moveTo(1078, 320);
  ctx.lineTo(1108, 268);
  ctx.lineTo(1138, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = time.glow > 0.4 ? '#ffd98a' : '#2c3a55';
  ctx.beginPath();
  ctx.arc(1108, 356, 10, Math.PI, 0);
  ctx.rect(1098, 356, 20, 24);
  ctx.fill();
}

function pine(ctx, x, base, h) {
  ctx.fillRect(x - 2, base - h * 0.24, 4, h * 0.24);
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.42 - tier * 0.1);
    const y = base - h * (0.18 + tier * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.38);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, world, time) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.height);
  grad.addColorStop(0, time.water[0]);
  grad.addColorStop(0.35, time.water[1]);
  grad.addColorStop(1, '#06182b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.width, VIEW.height - VIEW.waterY);

  // Sun/moon glitter path.
  const sunX = time.id === 'noon' ? 880 : 1010;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 8 + i * 6;
    const spread = 26 + i * 4.4;
    const x = sunX + Math.sin(world.t * 2.2 + i * 1.7) * spread * 0.5 + ((i * 67) % 60) - 30;
    const w = 16 + ((i * 31) % 44);
    ctx.fillStyle = time.id === 'night' ? 'rgba(200,220,255,0.34)' : 'rgba(255,205,140,0.4)';
    ctx.globalAlpha = clamp(0.85 - i * 0.016, 0.08, 0.85);
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  ctx.globalAlpha = 1;

  // Moving surface lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = VIEW.waterY + 16 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const yy = y + Math.sin(world.t * 1.8 + x * 0.02 + row * 1.6) * 2.4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Underwater light shafts and the sunken bell itself.
  ctx.fillStyle = `rgba(190,230,255,${0.05 + (1 - time.glow) * 0.05})`;
  for (let i = 0; i < 5; i++) {
    const x = 520 + i * 150 + Math.sin(world.t * 0.5 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY);
    ctx.lineTo(x + 42, VIEW.waterY);
    ctx.lineTo(x + 96, VIEW.height);
    ctx.lineTo(x + 10, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  drawSunkenBell(ctx, world);

  // Lake bed stones and weed.
  ctx.fillStyle = 'rgba(8,26,42,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 80) ctx.lineTo(x, 692 - ((x * 37) % 22));
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,110,84,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = 360 + ((i * 97) % 880);
    const sway = Math.sin(world.t * 1.6 + i * 2.1) * 9;
    ctx.beginPath();
    ctx.moveTo(x, 706);
    ctx.quadraticCurveTo(x + sway * 0.4, 660, x + sway, 624 - ((i * 43) % 40));
    ctx.stroke();
  }
}

function drawSunkenBell(ctx, world) {
  const x = 830;
  const y = 648;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.16);
  ctx.fillStyle = 'rgba(24,44,62,0.92)';
  ctx.beginPath();
  ctx.moveTo(-52, 34);
  ctx.quadraticCurveTo(-48, -34, -16, -52);
  ctx.quadraticCurveTo(0, -62, 16, -52);
  ctx.quadraticCurveTo(48, -34, 52, 34);
  ctx.lineTo(62, 46);
  ctx.lineTo(-62, 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,170,190,0.35)';
  ctx.fillRect(-62, 40, 124, 7);
  ctx.beginPath();
  ctx.arc(0, -64, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(24,44,62,0.92)';
  ctx.fill();
  ctx.restore();
  // A faint ring of bubbles rises from the bell mouth.
  ctx.strokeStyle = 'rgba(210,240,255,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const rise = (world.t * 22 + i * 34) % 180;
    ctx.beginPath();
    ctx.arc(x + Math.sin(world.t * 2 + i * 2) * 12, 640 - rise, 2.4 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSpotMarkers(ctx, world) {
  if (world.phase !== 'aim' && world.phase !== 'charge' && world.phase !== 'title') return;
  SPOTS.forEach((spot, i) => {
    const active = i === world.spotIdx;
    ctx.fillStyle = active ? 'rgba(255,209,102,0.2)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.ellipse((spot.x0 + spot.x1) / 2, VIEW.waterY + 22, (spot.x1 - spot.x0) / 2, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = active ? 'rgba(255,209,102,0.85)' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = active ? 2.4 : 1.4;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? '#ffd166' : 'rgba(255,255,255,0.75)';
    ctx.font = `700 ${active ? 17 : 14}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${spot.key} · ${spot.name}`, (spot.x0 + spot.x1) / 2, VIEW.waterY + 56);
  });
}

function drawShadows(ctx, world) {
  for (const s of world.shadows) {
    drawFishShadow(ctx, s.x, s.y, s.len, s.facing, s.phase, 0.3);
  }
  // The hooked fish, fighting under (and sometimes out of) the surface.
  if (world.phase === 'reel' && world.hooked) {
    const fish = world.hooked;
    const len = clamp(74 + fish.kg * 13, 80, 230);
    const leaping = fish.leapT > 0;
    const leapArc = leaping ? Math.sin((0.55 - fish.leapT) / 0.55 * Math.PI) : 0;
    const y = leaping ? VIEW.waterY - 26 - leapArc * 96 : VIEW.waterY + 54 + Math.sin(world.t * 6) * 12;
    ctx.save();
    ctx.translate(fish.x, y);
    ctx.rotate(leaping ? -0.5 + leapArc * 0.9 : Math.sin(world.t * 7) * 0.14);
    ctx.translate(-fish.x, -y);
    drawFish(ctx, fish.species, fish.x, y, len, -1, world.t * 16, leaping ? 1 : 0.88);
    ctx.restore();
    world.hooked.drawX = fish.x - len * 0.48;
    world.hooked.drawY = y;
  }
}

function drawReedsAndLilies(ctx, world, time) {
  // Lily pads with one dawnbell flower.
  const pads = [[486, 486], [560, 512], [1090, 500], [1176, 534], [690, 540]];
  for (const [x, y] of pads) {
    const bob = Math.sin(world.t * 1.7 + x) * 2;
    ctx.fillStyle = time.id === 'night' ? '#1d4a3a' : '#2e7d55';
    ctx.beginPath();
    ctx.ellipse(x, y + bob, 34, 10, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y + bob);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f6b8d0';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.55;
    ctx.beginPath();
    ctx.ellipse(560 + Math.cos(a) * 11, 500 + Math.sin(a) * 8, 9, 5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(560, 502, 5, 0, Math.PI * 2);
  ctx.fill();

  // Reeds at the left bank and around the shallows.
  ctx.strokeStyle = time.id === 'night' ? '#173d30' : '#2c6e4c';
  ctx.lineWidth = 4;
  for (let i = 0; i < 30; i++) {
    const x = i < 16 ? 8 + i * 13 : 428 + (i - 16) * 19;
    const h = (66 + ((i * 47) % 54)) * (i < 16 ? 1 : 0.52);
    const sway = Math.sin(world.t * 1.9 + i * 1.3) * 7;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY + 30);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY - h * 0.5, x + sway, VIEW.waterY - h);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(x + sway - 3.5, VIEW.waterY - h - 4, 7, 26);
    }
  }

  // Fireflies when the light goes.
  if (time.glow > 0.5) {
    for (let i = 0; i < 26; i++) {
      const x = 120 + ((i * 211 + Math.sin(world.t * 0.6 + i * 3) * 40 + 1280) % 1120);
      const y = 360 + ((i * 67) % 130) + Math.cos(world.t * 1.3 + i) * 12;
      const a = 0.25 + 0.75 * Math.abs(Math.sin(world.t * 2 + i * 2.4));
      ctx.fillStyle = `rgba(255,226,130,${a * time.glow})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function rodTip(world) {
  const bend = world.phase === 'reel' ? world.tension * 46
    : world.phase === 'charge' ? world.charge * 30
    : world.phase === 'bite' ? 26 : 8;
  return { x: 352 - bend * 0.35, y: 252 + bend };
}

function drawDockAndAngler(ctx, world, time) {
  // Dock planks and posts.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, VIEW.dockY, 392, 16);
  ctx.fillStyle = '#7d5836';
  for (let x = 6; x < 392; x += 46) ctx.fillRect(x, VIEW.dockY + 2, 40, 5);
  ctx.fillStyle = '#4e3520';
  for (const x of [36, 150, 262, 362]) ctx.fillRect(x, VIEW.dockY + 12, 15, 92);
  // Lantern on the dock post — lit whenever the light is low.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(368, 372, 7, 84);
  if (time.glow > 0.35) {
    const glow = ctx.createRadialGradient(372, 360, 4, 372, 360, 120);
    glow.addColorStop(0, 'rgba(255,196,100,0.75)');
    glow.addColorStop(1, 'rgba(255,196,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(240, 228, 264, 264);
  }
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(358, 344, 28, 34);
  ctx.fillStyle = time.glow > 0.35 ? '#ffcf7d' : '#8fa5b5';
  ctx.fillRect(363, 350, 18, 22);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(354, 346);
  ctx.lineTo(372, 330);
  ctx.lineTo(390, 346);
  ctx.closePath();
  ctx.fill();

  // Bucket and tackle box: the day's catch lives here.
  ctx.fillStyle = '#8a4f35';
  ctx.beginPath();
  ctx.moveTo(112, 452);
  ctx.lineTo(120, 412);
  ctx.lineTo(164, 412);
  ctx.lineTo(172, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a86a48';
  ctx.fillRect(118, 408, 48, 8);
  if (world.today.length > 0) {
    const last = world.today[world.today.length - 1];
    drawFish(ctx, last.species, 142, 404, 64, 1, world.t * 9, 1);
  }
  ctx.fillStyle = '#37586b';
  ctx.fillRect(52, 424, 52, 28);
  ctx.fillStyle = '#4a7289';
  ctx.fillRect(52, 424, 52, 9);
  ctx.strokeStyle = '#223c4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(78, 424, 13, Math.PI, 0);
  ctx.stroke();

  drawAngler(ctx, world);
}

function drawAngler(ctx, world) {
  const bob = Math.sin(world.t * 2) * 1.6;
  const lean = world.phase === 'reel' ? -world.tension * 9 : world.phase === 'charge' ? world.charge * 7 : 0;
  ctx.save();
  ctx.translate(238 + lean, 452 + bob);

  // Boots and legs.
  ctx.fillStyle = '#33414f';
  ctx.fillRect(-17, -58, 14, 52);
  ctx.fillRect(4, -58, 14, 52);
  ctx.fillStyle = '#22282f';
  ctx.fillRect(-21, -9, 24, 9);
  ctx.fillRect(2, -9, 26, 9);
  // Coat.
  const coat = ctx.createLinearGradient(0, -150, 0, -50);
  coat.addColorStop(0, '#c95f3d');
  coat.addColorStop(1, '#9c4429');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -52);
  ctx.quadraticCurveTo(-28, -118, -13, -142);
  ctx.lineTo(17, -142);
  ctx.quadraticCurveTo(29, -112, 25, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2d8ae';
  ctx.fillRect(-3, -142, 7, 88);
  // Scarf.
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-15, -148, 34, 13);
  ctx.beginPath();
  ctx.moveTo(-14, -136);
  ctx.lineTo(-30 + Math.sin(world.t * 3) * 4, -104);
  ctx.lineTo(-6, -108);
  ctx.closePath();
  ctx.fill();
  // Head and wide hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(2, -164, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath();
  ctx.arc(-4, -172, 17, Math.PI * 0.9, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = '#e0a83e';
  ctx.beginPath();
  ctx.ellipse(2, -180, 36, 9, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -182, 19, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c95f3d';
  ctx.fillRect(-17, -188, 38, 7);
  // Eye, looking at the water.
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.arc(12, -163, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Arms reaching to the rod grip.
  const gripX = 52;
  const gripY = -118 + (world.phase === 'charge' ? world.charge * 10 : 0);
  ctx.strokeStyle = '#b0512f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -132);
  ctx.quadraticCurveTo(38, -126, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -118);
  ctx.quadraticCurveTo(34, -104, gripX - 12, gripY + 16);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(gripX, gripY, 7.5, 0, Math.PI * 2);
  ctx.arc(gripX - 12, gripY + 16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The rod itself, bending under charge or a fighting fish.
  const tip = rodTip(world);
  const grip = { x: 238 + lean + 52, y: 452 + bob - 118 + (world.phase === 'charge' ? world.charge * 10 : 0) };
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 30);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 16, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,170,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 28);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 18, tip.x, tip.y - 1);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.arc(grip.x - 6, grip.y + 15, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a6472';
  ctx.beginPath();
  ctx.arc(grip.x - 6, grip.y + 15, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLineAndTackle(ctx, world) {
  const tip = rodTip(world);
  let target = null;
  if (world.phase === 'cast') {
    const t = clamp(world.lure.t, 0, 1);
    const x = lerp(world.lure.x, world.lure.tx, t);
    const y = lerp(world.lure.y, world.lure.ty, t) - Math.sin(t * Math.PI) * 190;
    target = { x, y };
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.phase === 'wait' || world.phase === 'bite') {
    const dip = world.bobber.dip * 15;
    const bobY = VIEW.waterY + Math.sin(world.t * 3.2) * 2.4 + dip;
    target = { x: world.bobber.x, y: bobY };
    // Bobber: red top, white belly, antenna.
    ctx.strokeStyle = '#f4f1e6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(world.bobber.x, bobY - 4);
    ctx.lineTo(world.bobber.x, bobY - 20);
    ctx.stroke();
    ctx.fillStyle = '#e8452c';
    ctx.beginPath();
    ctx.arc(world.bobber.x, bobY, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f7f3e8';
    ctx.beginPath();
    ctx.arc(world.bobber.x, bobY, 10, 0, Math.PI);
    ctx.fill();
    if (world.phase === 'bite') {
      ctx.fillStyle = '#ffd166';
      ctx.font = '900 44px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', world.bobber.x, bobY - 34 + Math.sin(world.t * 18) * 4);
    }
  } else if (world.phase === 'reel' && world.hooked) {
    target = { x: world.hooked.drawX ?? world.hooked.x, y: world.hooked.drawY ?? VIEW.waterY + 40 };
  } else if (world.phase === 'aim' || world.phase === 'charge' || world.phase === 'title') {
    target = { x: tip.x + 14, y: tip.y + 42 + Math.sin(world.t * 2.4) * 4 };
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!target) return;

  // Line sag tells the tension story: slack curves, a fight pulls it straight
  // and hot.
  const tension = world.phase === 'reel' ? world.tension : 0.12;
  const sag = (1 - clamp(tension, 0, 1)) * 74;
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + sag;
  ctx.strokeStyle = world.phase === 'reel' && tension > 0.78
    ? 'rgba(255,96,80,0.95)'
    : 'rgba(245,248,255,0.88)';
  ctx.lineWidth = world.phase === 'reel' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
}

function drawParticles(ctx, world) {
  ctx.strokeStyle = 'rgba(230,246,255,0.55)';
  ctx.lineWidth = 1.8;
  for (const r of world.ripples) {
    ctx.globalAlpha = clamp(1 - r.r / r.max, 0, 1) * 0.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(235,248,255,0.92)';
  for (const p of world.particles) {
    ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
