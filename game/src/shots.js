// Deterministic screenshot scenes: ?shot=cover|play|shop|catch&seed=1
// Each one is a real game state, posed so a single frame shows the whole
// loop — water, line, fish, counted catch, and what the day was worth.

import { SPECIES, VIEW } from './config.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function entry(id, kg, value, spot, time) {
  return { species: byId(id), kg, value, spot, time, day: 3 };
}

function seedLog(world) {
  world.day = 3;
  world.today = [
    entry('perch', 0.82, 15, 'Reed Shallows', 'Dawn'),
    entry('dace', 0.64, 14, 'Reed Shallows', 'Dawn'),
    entry('carp', 2.9, 76, 'Sunken Bell', 'Noon'),
    entry('trout', 1.74, 66, 'Sunken Bell', 'Noon'),
  ];
  world.log = [...world.today].reverse();
  world.best = world.today[2];
  world.stats = { casts: 9, caught: 7, escaped: 1, snapped: 1, earned: 342 };
  world.coins = 186;
  world.gear = { rod: 1, line: 1, lure: 0 };
}

function splashAt(world, x, count, power) {
  for (let i = 0; i < count; i++) {
    world.particles.push({
      x: x + world.rng.range(-26, 26),
      y: VIEW.waterY - world.rng.range(0, 54) * power,
      vx: world.rng.range(-70, 70),
      vy: world.rng.range(-160, -40),
      life: 0.9, t: world.rng.range(0, 0.35), r: world.rng.range(2, 4.6),
    });
  }
  world.ripples.push({ x, y: VIEW.waterY + 5, r: 30, t: 0, max: 96 });
  world.ripples.push({ x, y: VIEW.waterY + 9, r: 58, t: 0, max: 130 });
}

export function applyShot(world, name) {
  seedLog(world);
  world.t = 14.25;
  world.message = '';
  world.messageT = 0;
  world.hint = '';

  if (name === 'cover') {
    // Dusk, a Bellfin Trout leaping on a tight line, log and counters live.
    world.timeIdx = 2;
    world.spotIdx = 1;
    world.baitIdx = 1;
    world.phase = 'reel';
    world.bobber = { x: 858, y: VIEW.waterY, dip: 0 };
    world.hooked = {
      species: byId('trout'), kg: 3.08, value: 118, dist: 0.52, stamina: 0.55,
      burstT: 2, bursting: 0.6, warning: 0, x: 640, leapT: 0.34,
    };
    world.tension = 0.72;
    world.reeling = true;
    splashAt(world, 640, 46, 1.3);
    world.message = 'Hooked! A Bellfin Trout is running for the bell.';
    world.messageT = 99;
  } else if (name === 'play') {
    // Dawn, bobber teased by a nibble — the reading moment of the game.
    world.timeIdx = 0;
    world.spotIdx = 1;
    world.baitIdx = 1;
    world.phase = 'wait';
    world.bobber = { x: 826, y: VIEW.waterY, dip: 0.5 };
    world.hint = 'Watch the bobber. Nibbles tease — the real bite pulls it under.';
    world.message = 'Sweet cast — right in Sunken Bell.';
    world.messageT = 99;
    world.ripples.push({ x: 826, y: VIEW.waterY + 5, r: 22, t: 0, max: 64 });
    world.ripples.push({ x: 826, y: VIEW.waterY + 8, r: 44, t: 0, max: 92 });
  } else if (name === 'shop') {
    world.timeIdx = 1;
    world.phase = 'shop';
    world.shopReturn = 'aim';
    world.coins = 214;
    world.gear = { rod: 1, line: 0, lure: 1 };
  } else if (name === 'catch') {
    // Night at Lantern Deep: the rare one, landed and counted.
    world.timeIdx = 3;
    world.spotIdx = 2;
    world.baitIdx = 2;
    world.today.push(entry('pike', 4.82, 222, 'Lantern Deep', 'Night'));
    world.stats.caught = 8;
    world.coins = 408;
    world.card = { ...entry('pike', 4.82, 222, 'Lantern Deep', 'Night'), isBest: true };
    world.best = world.card;
    world.phase = 'caught';
    splashAt(world, 392, 30, 1);
  } else {
    world.phase = 'title';
    world.timeIdx = 2;
  }
  return world;
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot');
}
