// Dawnbell Lake — boot, the frame loop, and what each press means per phase.
// A complete fishing game: choose a spot and bait, charge the cast, read
// the bite, fight the fish on line tension, log the day, buy better gear.

import { VIEW } from './config.js';
import { seedFromUrl } from './random.js';
import { buyGear, chooseBait, chooseSpot, createWorld, pressAction, reelInEarly, releaseCast, say, toggleShop, updateWorld } from './world.js';
import { drawScene } from './scene.js';
import { drawHud, hudButtons } from './hud.js';
import { bindInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';
import { toggleMute, wakeAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const world = createWorld(seedFromUrl());
const shot = shotFromUrl();
if (shot) applyShot(world, shot);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const held = bindInput(canvas, VIEW, {
  press() {
    wakeAudio();
    if (world.phase === 'shop') return;
    pressAction(world);
  },
  release() {
    if (world.phase === 'charge') releaseCast(world);
  },
  click(x, y) {
    wakeAudio();
    for (const button of hudButtons(world)) {
      if (x < button.x || x > button.x + button.w || y < button.y || y > button.y + button.h) continue;
      if (button.id.startsWith('spot:')) chooseSpot(world, Number(button.id.slice(5)));
      else if (button.id.startsWith('bait:')) chooseBait(world, Number(button.id.slice(5)));
      else if (button.id.startsWith('buy:')) buyGear(world, button.id.slice(4));
      else if (button.id === 'shop') toggleShop(world);
      return true;
    }
    return false;
  },
  aim(x) {
    if (world.phase === 'aim') world.aimX = x;
  },
  spot(index) { wakeAudio(); chooseSpot(world, index); },
  bait(index) { wakeAudio(); chooseBait(world, index); },
  shop() { wakeAudio(); toggleShop(world); },
  reelIn() { reelInEarly(world); },
  mute() { say(world, toggleMute() ? 'Sound off. (M)' : 'Sound on. (M)'); },
});

let last = performance.now();
let statusT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) updateWorld(world, dt, held.space || held.mouse);
  drawScene(ctx, world);
  drawHud(ctx, world);
  statusT -= dt;
  if (statusT <= 0) {
    statusT = 0.6;
    status.textContent = `${world.phase}. Day ${world.day}, caught ${world.stats.caught}, ${world.coins} coins. ${world.message}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
