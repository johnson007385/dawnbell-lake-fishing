// Dawnbell Lake — interface: counters, meters, the log, the shop, cards.
// Panels stay at the edges so the water keeps the middle of the frame.

import { BAITS, GEAR, RARITY_COLOURS, SPOTS, TIMES, VIEW } from './config.js';
import { clamp } from './random.js';
import { drawFish } from './fish-art.js';
import { gearTier } from './world.js';

const INK = '#f4ecd9';
const PANEL = 'rgba(16,28,44,0.82)';
const EDGE = 'rgba(255,209,102,0.55)';

export function panel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size = 16, colour = INK, align = 'left', weight = 600) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Clickable regions, rebuilt each frame from the same numbers that draw them.
export function hudButtons(world) {
  const buttons = [];
  if (world.phase === 'aim' || world.phase === 'title') {
    SPOTS.forEach((spot, i) => buttons.push({ id: `spot:${i}`, x: 18 + i * 196, y: 646, w: 186, h: 56 }));
    BAITS.forEach((bait, i) => buttons.push({ id: `bait:${i}`, x: 1012, y: 150 + i * 62, w: 250, h: 54 }));
  }
  buttons.push({ id: 'shop', x: 1012, y: 86, w: 250, h: 52 });
  if (world.phase === 'shop') {
    GEAR.forEach((gear, i) => buttons.push({ id: `buy:${gear.id}`, x: 760, y: 196 + i * 118, w: 196, h: 52 }));
    buttons.push({ id: 'shop', x: 760, y: 560, w: 196, h: 52 });
  }
  return buttons;
}

export function drawHud(ctx, world) {
  drawTopBar(ctx, world);
  if (world.phase === 'aim' || world.phase === 'title') {
    drawSpotBar(ctx, world);
    drawBaitBar(ctx, world);
  }
  if (world.phase === 'charge') drawChargeMeter(ctx, world);
  if (world.phase === 'reel') drawTensionMeter(ctx, world);
  if (world.phase === 'bite') drawBiteBanner(ctx, world);
  drawMessage(ctx, world);
  if (world.phase === 'title') drawTitle(ctx, world);
  if (world.phase === 'shop') drawShop(ctx, world);
  if (world.phase === 'caught' && world.card) drawCaughtCard(ctx, world);
  if (world.phase === 'dayend' && world.daySummary) drawDayEnd(ctx, world);
}

function drawTopBar(ctx, world) {
  panel(ctx, 16, 14, 760, 62, 16);
  text(ctx, 'DAWNBELL LAKE', 36, 38, 25, '#ffd166', 'left', 900);
  const time = TIMES[world.timeIdx];
  text(ctx, `Day ${world.day} · ${time.label} ${time.clock}`, 36, 63, 15, '#cfe3ee');
  const todayWorth = world.today.reduce((s, c) => s + c.value, 0);
  stat(ctx, 330, 'CAUGHT', `${world.stats.caught}`);
  stat(ctx, 440, 'TODAY', `${world.today.length} fish · ${todayWorth}c`);
  stat(ctx, 610, 'COINS', `${world.coins}c`);
  // Shop button.
  panel(ctx, 1012, 86, 250, 52, 14);
  text(ctx, world.phase === 'shop' ? 'Close shop  (B)' : 'Tackle shop  (B)', 1137, 112, 19, '#ffd166', 'center', 800);
  drawMiniLog(ctx, world);
}

function stat(ctx, x, label, value) {
  text(ctx, label, x, 32, 12, '#9fc3d8', 'left', 800);
  text(ctx, value, x, 56, 21, INK, 'left', 800);
}

// The day's log, always on screen: what the day was worth so far.
function drawMiniLog(ctx, world) {
  const entries = world.today.slice(-4).reverse();
  const h = 44 + Math.max(1, entries.length) * 27;
  panel(ctx, 16, 88, 318, h, 14);
  const worth = world.today.reduce((s, c) => s + c.value, 0);
  text(ctx, `DAY LOG — worth ${worth}c`, 32, 110, 15, '#ffd166', 'left', 900);
  if (entries.length === 0) {
    text(ctx, 'Nothing yet. The lake is waiting.', 32, 140, 15, '#cfe3ee');
    return;
  }
  entries.forEach((entry, i) => {
    const y = 140 + i * 27;
    ctx.fillStyle = RARITY_COLOURS[entry.species.rarity];
    ctx.beginPath();
    ctx.arc(38, y, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, entry.species.name, 52, y, 15.5, INK);
    text(ctx, `${entry.kg.toFixed(2)} kg · ${entry.value}c`, 318, y, 15, '#ffd166', 'right', 800);
  });
}

function drawSpotBar(ctx, world) {
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 196;
    const active = i === world.spotIdx;
    panel(ctx, x, 646, 186, 56, 13);
    if (active) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, 646, 186, 56, 13);
      ctx.stroke();
    }
    text(ctx, `${spot.key}  ${spot.name}`, x + 14, 666, 16.5, active ? '#ffd166' : INK, 'left', 800);
    text(ctx, 'depth ' + '●'.repeat(spot.depth) + '○'.repeat(3 - spot.depth), x + 14, 689, 13, '#9fc3d8');
  });
  text(ctx, 'Hold SPACE / mouse to charge — release to cast', 1262, 690, 16, 'rgba(244,236,217,0.92)', 'right', 700);
}

function drawBaitBar(ctx, world) {
  text(ctx, 'BAIT', 1012, 132, 13, '#9fc3d8', 'left', 900);
  BAITS.forEach((bait, i) => {
    const y = 150 + i * 62;
    const active = i === world.baitIdx;
    panel(ctx, 1012, y, 250, 54, 13);
    if (active) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(1012, y, 250, 54, 13);
      ctx.stroke();
    }
    text(ctx, `${bait.key}  ${bait.name}`, 1028, y + 19, 17, active ? '#ffd166' : INK, 'left', 800);
    text(ctx, bait.cost === 0 ? 'free' : `${bait.cost}c / cast`, 1246, y + 19, 14, '#9fc3d8', 'right');
    text(ctx, bait.blurb, 1028, y + 40, 12.5, '#cfe3ee');
  });
}

function drawChargeMeter(ctx, world) {
  const spot = SPOTS[world.spotIdx];
  const rod = gearTier(world, 'rod');
  // Where the charge must land for the lure to fall inside the chosen spot.
  const lo = clamp(((spot.x0 - 420) / 790) / rod.power, 0, 1);
  const hi = clamp(((spot.x1 - 420) / 790) / rod.power, 0, 1);
  const x = 390;
  const y = 632;
  const w = 520;
  panel(ctx, x - 18, y - 40, w + 36, 96, 16);
  text(ctx, `CAST POWER — land in ${spot.name}`, x + w / 2, y - 18, 16, '#ffd166', 'center', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(127,208,138,0.85)';
  ctx.fillRect(x + lo * w, y, (hi - lo) * w, 24);
  const fill = ctx.createLinearGradient(x, 0, x + w, 0);
  fill.addColorStop(0, '#5fb6e8');
  fill.addColorStop(0.7, '#ffd166');
  fill.addColorStop(1, '#e8452c');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w * world.charge, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * world.charge - 2, y - 5, 4, 34);
}

function drawTensionMeter(ctx, world) {
  const fish = world.hooked;
  const line = gearTier(world, 'line');
  const x = 390;
  const y = 618;
  const w = 520;
  panel(ctx, x - 18, y - 52, w + 36, 122, 16);
  text(ctx, fish.bursting > 0 ? 'IT RUNS! EASE OFF!' : fish.warning > 0 ? 'It gathers itself…' : 'LINE TENSION', x + w / 2, y - 30, 17, fish.bursting > 0 ? '#ff8a75' : '#ffd166', 'center', 900);
  // Tension bar with the safe zone and the snap line marked.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(127,208,138,0.55)';
  ctx.fillRect(x + w * 0.3, y, w * 0.5, 24);
  ctx.fillStyle = 'rgba(232,69,44,0.75)';
  ctx.fillRect(x + w * line.tensionCap, y, w * (1 - line.tensionCap), 24);
  const t = clamp(world.tension, 0, 1);
  ctx.fillStyle = t > line.tensionCap ? '#ff5040' : t > 0.78 ? '#ffb04e' : '#ffd166';
  ctx.beginPath();
  ctx.roundRect(x, y, w * t, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * t - 2, y - 5, 4, 34);
  text(ctx, 'snap', x + w * line.tensionCap + 4, y + 12, 12, '#ffb3a6', 'left', 800);
  // Distance-to-dock bar: the catch getting closer.
  const dist = clamp(1 - fish.dist, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(x, y + 36, w, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#5fb6e8';
  ctx.beginPath();
  ctx.roundRect(x, y + 36, w * dist, 14, 7);
  ctx.fill();
  text(ctx, `reeling in — ${Math.round(dist * 100)}%`, x + w / 2, y + 43, 12.5, '#eaf6ff', 'center', 800);
  if (world.slackT > 0.3) text(ctx, 'SLACK LINE!', x + w / 2, y - 52 + 0, 15, '#ff8a75', 'center', 900);
}

function drawBiteBanner(ctx, world) {
  const pulse = 1 + Math.sin(world.t * 16) * 0.05;
  ctx.save();
  ctx.translate(640, 168);
  ctx.scale(pulse, pulse);
  panel(ctx, -190, -38, 380, 76, 18);
  text(ctx, 'BITE! STRIKE!', 0, -8, 34, '#ffd166', 'center', 900);
  text(ctx, 'press SPACE or click', 0, 22, 16, INK, 'center', 700);
  ctx.restore();
}

function drawMessage(ctx, world) {
  if (world.messageT > 0 && world.message) {
    ctx.font = '700 19px system-ui, sans-serif';
    const w = ctx.measureText(world.message).width + 44;
    panel(ctx, 640 - w / 2, 86, w, 44, 22);
    text(ctx, world.message, 640, 109, 19, INK, 'center', 700);
  } else if (world.hint && (world.phase === 'wait' || world.phase === 'reel')) {
    text(ctx, world.hint, 640, 706, 16, 'rgba(244,236,217,0.9)', 'center', 600);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(8,16,30,0.34)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 150, 600, 330, 24);
  text(ctx, 'DAWNBELL LAKE', 640, 212, 52, '#ffd166', 'center', 900);
  text(ctx, 'A quiet lake, a drowned bell, and fish worth reading.', 640, 254, 18, INK, 'center');
  const lines = [
    '1 / 2 / 3 — choose a spot      Q / W / E — choose bait',
    'Hold SPACE or mouse — charge the cast, release to throw',
    'Nibbles tease. Strike only on the deep dip: BITE!',
    'Hold to reel, ease off when it runs. Red needle = snapped line.',
    'Sell the day in the log, buy better gear in the shop (B).',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 300 + i * 30, 16.5, '#cfe3ee', 'center'));
  const pulse = 0.75 + Math.abs(Math.sin(world.t * 2.6)) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE or click to fish', 640, 452, 21, '#ffd166', 'center', 900);
  ctx.globalAlpha = 1;
}

function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(8,16,30,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 250, 96, 780, 540, 22);
  text(ctx, 'TACKLE SHOP', 640, 140, 36, '#ffd166', 'center', 900);
  text(ctx, `You have ${world.coins}c · caught ${world.stats.caught} · earned ${world.stats.earned}c`, 640, 172, 16, '#cfe3ee', 'center');
  GEAR.forEach((gear, i) => {
    const y = 196 + i * 118;
    const tier = world.gear[gear.id];
    const current = gear.tiers[tier];
    const next = gear.tiers[tier + 1];
    panel(ctx, 292, y, 696, 104, 16);
    text(ctx, gear.name.toUpperCase(), 322, y + 26, 14, '#9fc3d8', 'left', 900);
    text(ctx, current.name, 322, y + 54, 23, INK, 'left', 800);
    text(ctx, gearBlurb(gear.id, current), 322, y + 82, 14.5, '#cfe3ee');
    // Tier pips.
    gear.tiers.forEach((_, p) => {
      ctx.fillStyle = p <= tier ? '#ffd166' : 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(448 + p * 22, y + 26, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    if (next) {
      const afford = world.coins >= next.price;
      ctx.fillStyle = afford ? '#2e7d55' : 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.roundRect(760, y + 26, 196, 52, 13);
      ctx.fill();
      text(ctx, `Buy ${next.name}`, 858, y + 44, 15.5, afford ? '#fff' : '#9fc3d8', 'center', 800);
      text(ctx, `${next.price}c`, 858, y + 65, 15, afford ? '#ffd166' : '#9fc3d8', 'center', 800);
    } else {
      text(ctx, 'BEST ON THE LAKE', 858, y + 52, 15, '#ffd166', 'center', 900);
    }
  });
  panel(ctx, 760, 560, 196, 52, 13);
  text(ctx, 'Back to the water (B)', 858, 586, 16, '#ffd166', 'center', 800);
  text(ctx, 'Gear changes the cast and the fight — not just a number.', 470, 586, 15, '#cfe3ee', 'center');
}

function gearBlurb(id, tier) {
  if (id === 'rod') return `Reach ×${tier.power.toFixed(2)} · wider sweet spot for far spots`;
  if (id === 'line') return `Snaps above ${Math.round(tier.tensionCap * 100)}% tension · reel speed ×${tier.reel.toFixed(2)}`;
  return tier.rareBonus === 0 ? 'Plain and honest. Rare fish pass it by.' : `Rare fish notice it (+${Math.round(tier.rareBonus * 100)}% rare pull)`;
}

function drawCaughtCard(ctx, world) {
  const card = world.card;
  ctx.fillStyle = 'rgba(8,16,30,0.4)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 370, 128, 540, 430, 24);
  text(ctx, card.isBest ? 'NEW PERSONAL BEST!' : 'CAUGHT!', 640, 172, 34, '#ffd166', 'center', 900);
  const len = clamp(210 + card.kg * 16, 220, 400);
  drawFish(ctx, card.species, 640, 292, len, -1, world.t * 10, 1);
  text(ctx, card.species.name, 640, 392, 34, RARITY_COLOURS[card.species.rarity], 'center', 900);
  text(ctx, `${card.species.rarity} · ${card.kg.toFixed(2)} kg · ${card.spot} · ${card.time}`, 640, 428, 17, '#cfe3ee', 'center');
  text(ctx, `Sold to the log for ${card.value}c`, 640, 464, 21, '#ffd166', 'center', 800);
  const worth = world.today.reduce((s, c) => s + c.value, 0);
  text(ctx, `Day ${world.day} so far: ${world.today.length} fish worth ${worth}c · ${world.coins}c in pocket`, 640, 498, 15.5, INK, 'center');
  text(ctx, 'SPACE / click — cast again      B — shop', 640, 532, 15, '#9fc3d8', 'center', 700);
}

function drawDayEnd(ctx, world) {
  const summary = world.daySummary;
  ctx.fillStyle = 'rgba(8,16,30,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 110, 600, 500, 24);
  text(ctx, `DAY ${summary.day} — THE LOG`, 640, 158, 34, '#ffd166', 'center', 900);
  text(ctx, summary.count === 0 ? 'An empty bucket, but the lake was kind to look at.' : `${summary.count} fish · the day was worth ${summary.earned}c`, 640, 196, 19, INK, 'center', 700);
  summary.entries.slice(-8).forEach((entry, i) => {
    const y = 240 + i * 36;
    ctx.fillStyle = RARITY_COLOURS[entry.species.rarity];
    ctx.beginPath();
    ctx.arc(430, y, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, entry.species.name, 448, y, 18, INK);
    text(ctx, `${entry.kg.toFixed(2)} kg`, 730, y, 17, '#cfe3ee', 'right');
    text(ctx, `${entry.value}c`, 850, y, 17, '#ffd166', 'right', 800);
  });
  if (summary.best) {
    text(ctx, `Best of the day: ${summary.best.species.name}, ${summary.best.kg.toFixed(2)} kg`, 640, 548, 17, '#ffd166', 'center', 800);
  }
  text(ctx, 'SPACE / click — ring the dawn bell for tomorrow', 640, 582, 16, '#9fc3d8', 'center', 700);
}
