// Dawnbell Lake — game state and rules. Rendering lives in scene.js/hud.js;
// this file only decides what happens: casts, bites, fights, the day's log.

import { BAITS, GEAR, SPECIES, SPOTS, TIMES, VIEW, speciesWeight } from './config.js';
import { clamp, makeRandom } from './random.js';
import { sfx } from './audio.js';

export function createWorld(seed) {
  const rng = makeRandom(seed);
  const world = {
    rng,
    phase: 'title',
    t: 0,
    day: 1,
    timeIdx: 2, // open at dusk: the lake at its prettiest
    coins: 30,
    spotIdx: 1,
    baitIdx: 0,
    gear: { rod: 0, line: 0, lure: 0 },
    aimX: 830,
    charge: 0,
    chargeDir: 1,
    lure: { x: 330, y: 300, tx: 830, ty: VIEW.waterY, t: 0 },
    bobber: { x: 830, y: VIEW.waterY, dip: 0 },
    waitT: 0,
    biteAt: 3,
    nibbles: [],
    biteWindow: 0,
    hooked: null,
    tension: 0,
    overT: 0,
    slackT: 0,
    reeling: false,
    landedInSpot: false,
    log: [],
    today: [],
    best: null,
    stats: { casts: 0, caught: 0, escaped: 0, snapped: 0, earned: 0 },
    message: '',
    messageT: 0,
    hint: '',
    particles: [],
    ripples: [],
    shadows: [],
    shake: 0,
    card: null,
    shopReturn: 'aim',
    daySummary: null,
    flash: 0,
  };
  for (let i = 0; i < 9; i++) world.shadows.push(spawnShadow(world, true));
  return world;
}

function spawnShadow(world, anywhere = false) {
  const rng = world.rng;
  const facing = rng.chance(0.5) ? 1 : -1;
  return {
    x: anywhere ? rng.range(360, 1240) : (facing > 0 ? 330 : 1270),
    y: rng.range(VIEW.waterY + 46, 668),
    len: rng.range(46, 130),
    speed: rng.range(14, 42) * facing,
    facing,
    phase: rng.range(0, Math.PI * 2),
  };
}

export function gearTier(world, id) {
  const def = GEAR.find((g) => g.id === id);
  return def.tiers[world.gear[id]];
}

export function say(world, text, seconds = 3.2) {
  world.message = text;
  world.messageT = seconds;
}

function splash(world, x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    world.particles.push({
      x, y,
      vx: world.rng.range(-90, 90) * power,
      vy: world.rng.range(-260, -60) * power,
      life: world.rng.range(0.35, 0.8),
      t: 0,
      r: world.rng.range(1.6, 4.2),
    });
  }
  world.ripples.push({ x, y: VIEW.waterY + 4, r: 6, t: 0, max: 46 * power + 20 });
}

export function beginCharge(world) {
  if (world.phase !== 'aim') return;
  world.phase = 'charge';
  world.charge = 0;
  world.chargeDir = 1;
}

export function releaseCast(world) {
  if (world.phase !== 'charge') return;
  const bait = BAITS[world.baitIdx];
  if (bait.cost > world.coins) {
    say(world, `Not enough coins for ${bait.name} — worm it is.`);
    world.baitIdx = 0;
  } else if (bait.cost > 0) {
    world.coins -= bait.cost;
  }
  const rod = gearTier(world, 'rod');
  const reach = clamp(world.charge * rod.power, 0, 1.12);
  const landX = 420 + reach * 790;
  world.lure = { x: 336, y: 286, tx: landX, ty: VIEW.waterY, t: 0 };
  world.phase = 'cast';
  world.stats.casts += 1;
  sfx.cast();
}

function landLure(world) {
  const x = world.lure.tx;
  world.bobber = { x, y: VIEW.waterY, dip: 0 };
  const spot = SPOTS[world.spotIdx];
  world.landedInSpot = x >= spot.x0 && x <= spot.x1;
  const landedSpot = SPOTS.findIndex((s) => x >= s.x0 && x <= s.x1);
  if (landedSpot >= 0 && landedSpot !== world.spotIdx) {
    world.spotIdx = landedSpot;
    say(world, `Landed in ${SPOTS[landedSpot].name}.`);
  } else if (world.landedInSpot) {
    say(world, `Sweet cast — right in ${spot.name}.`);
  } else {
    say(world, 'Short of the spot. The fish here are smaller.');
  }
  splash(world, x, VIEW.waterY, 16, 0.8);
  sfx.plop();
  scheduleBite(world);
  world.phase = 'wait';
}

function scheduleBite(world) {
  const bait = BAITS[world.baitIdx];
  const base = world.rng.range(2.6, 6.5) / bait.nibbleRate;
  world.biteAt = world.landedInSpot ? base * 0.75 : base;
  world.waitT = 0;
  world.nibbles = [];
  // Fake nibbles first: small dips that teach you to wait for the deep one.
  let t = world.rng.range(0.7, 1.6);
  while (t < world.biteAt - 0.5) {
    world.nibbles.push({ at: t, done: false });
    t += world.rng.range(0.8, 1.9) / bait.nibbleRate;
  }
  world.hint = 'Watch the bobber. Nibbles tease — the real bite pulls it under.';
}

function rollFish(world) {
  const rareBonus = BAITS[world.baitIdx].rareBonus + gearTier(world, 'lure').rareBonus + (world.landedInSpot ? 0.25 : 0);
  const weights = SPECIES.map((s) => speciesWeight(s, world.spotIdx, world.timeIdx, rareBonus));
  const species = SPECIES[world.rng.weighted(weights)];
  const kg = world.rng.range(species.kg[0], species.kg[1]);
  const value = Math.max(2, Math.round(kg * species.value * world.rng.range(0.9, 1.15)));
  return { species, kg, value };
}

export function pressAction(world) {
  switch (world.phase) {
    case 'title':
      world.phase = 'aim';
      say(world, 'Dawnbell Lake. Pick a spot, hold to charge, release to cast.');
      break;
    case 'aim':
      beginCharge(world);
      break;
    case 'wait': {
      // Striking at a nibble spooks the fish; striking at nothing costs time.
      const nibbling = world.nibbles.some((n) => Math.abs(world.waitT - n.at) < 0.28);
      splash(world, world.bobber.x, VIEW.waterY, 8, 0.6);
      if (nibbling) {
        say(world, 'Too soon — that was only a nibble. It spooked.');
        scheduleBite(world);
        world.biteAt += 2.5;
      } else {
        say(world, 'Nothing there yet. Wait for the deep dip.');
      }
      break;
    }
    case 'bite':
      hookFish(world);
      break;
    case 'caught':
      dismissCard(world);
      break;
    case 'dayend':
      nextDay(world);
      break;
    default:
      break;
  }
}

function hookFish(world) {
  const fish = rollFish(world);
  world.hooked = {
    ...fish,
    dist: 1,
    stamina: 1,
    burstT: world.rng.range(1.6, 3),
    bursting: 0,
    warning: 0,
    x: world.bobber.x,
    leapT: 0,
  };
  world.phase = 'reel';
  world.tension = 0.45;
  world.overT = 0;
  world.slackT = 0;
  world.hint = 'Hold to reel. Ease off when it runs — keep the needle out of the red.';
  say(world, `Hooked! Something ${fish.species.rarity === 'Common' ? 'small' : fish.species.rarity.toLowerCase()} is on.`);
  splash(world, world.bobber.x, VIEW.waterY, 26, 1.2);
  world.shake = 5;
  sfx.hook();
  sfx.splash();
}

function finishCast(world) {
  world.hooked = null;
  world.tension = 0;
  world.reeling = false;
  // The clock moves on after every cast; night ending closes the day.
  if (world.timeIdx >= TIMES.length - 1) {
    world.daySummary = summariseDay(world);
    world.phase = 'dayend';
    sfx.bell();
  } else {
    world.timeIdx += 1;
    world.phase = 'aim';
    say(world, `${TIMES[world.timeIdx].label} settles over the lake (${TIMES[world.timeIdx].clock}).`, 3.6);
  }
}

function summariseDay(world) {
  const earned = world.today.reduce((sum, c) => sum + c.value, 0);
  const best = world.today.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
  return { day: world.day, count: world.today.length, earned, best, entries: [...world.today] };
}

function nextDay(world) {
  world.day += 1;
  world.timeIdx = 0;
  world.today = [];
  world.daySummary = null;
  world.phase = 'aim';
  say(world, `Day ${world.day}. The dawn bell rings over still water.`);
  sfx.bell();
}

function landFish(world) {
  const fish = world.hooked;
  const entry = {
    species: fish.species, kg: fish.kg, value: fish.value,
    spot: SPOTS[world.spotIdx].name, time: TIMES[world.timeIdx].label, day: world.day,
  };
  const isBest = !world.best || fish.kg > world.best.kg;
  if (isBest) world.best = entry;
  world.log.unshift(entry);
  world.today.push(entry);
  world.coins += fish.value;
  world.stats.caught += 1;
  world.stats.earned += fish.value;
  world.card = { ...entry, isBest };
  world.phase = 'caught';
  world.shake = 7;
  splash(world, 392, VIEW.waterY - 6, 42, 1.5);
  sfx.splash(true);
  sfx.catchJingle(fish.species.rarity === 'Epic' || fish.species.rarity === 'Legendary');
  sfx.coin();
}

function dismissCard(world) {
  world.card = null;
  finishCast(world);
}

export function reelInEarly(world) {
  if (world.phase !== 'wait' && world.phase !== 'bite') return;
  say(world, 'Reeled in. The clock moves on.');
  finishCast(world);
}

export function chooseSpot(world, index) {
  if (world.phase !== 'aim' && world.phase !== 'title') return;
  world.spotIdx = index;
  world.aimX = (SPOTS[index].x0 + SPOTS[index].x1) / 2;
  say(world, `${SPOTS[index].name} — ${SPOTS[index].blurb}`, 3.6);
}

export function chooseBait(world, index) {
  if (world.phase !== 'aim' && world.phase !== 'title') return;
  world.baitIdx = index;
  say(world, `${BAITS[index].name} — ${BAITS[index].blurb}`);
}

export function toggleShop(world) {
  if (world.phase === 'shop') {
    world.phase = world.shopReturn;
  } else if (world.phase === 'aim' || world.phase === 'title' || world.phase === 'caught') {
    world.shopReturn = world.phase === 'caught' ? 'caught' : 'aim';
    world.phase = 'shop';
  }
}

export function buyGear(world, gearId) {
  const def = GEAR.find((g) => g.id === gearId);
  const next = def.tiers[world.gear[gearId] + 1];
  if (!next) { say(world, `${def.name} is already the best on the lake.`); return; }
  if (world.coins < next.price) {
    say(world, `${next.name} costs ${next.price}c — you have ${world.coins}c.`);
    sfx.denied();
    return;
  }
  world.coins -= next.price;
  world.gear[gearId] += 1;
  say(world, `Bought the ${next.name}. The next cast will feel it.`);
  sfx.buy();
}

export function updateWorld(world, dt, held) {
  world.t += dt;
  if (world.messageT > 0) world.messageT -= dt;
  world.shake = Math.max(0, world.shake - dt * 22);
  world.flash = Math.max(0, world.flash - dt * 2.4);
  updateAmbient(world, dt);

  switch (world.phase) {
    case 'charge': {
      world.charge += world.chargeDir * dt * 0.85;
      if (world.charge >= 1) { world.charge = 1; world.chargeDir = -1; }
      if (world.charge <= 0) { world.charge = 0; world.chargeDir = 1; }
      break;
    }
    case 'cast': {
      world.lure.t += dt / 0.78;
      if (world.lure.t >= 1) landLure(world);
      break;
    }
    case 'wait': {
      world.waitT += dt;
      world.bobber.dip = Math.max(0, world.bobber.dip - dt * 3);
      for (const nibble of world.nibbles) {
        if (!nibble.done && world.waitT >= nibble.at) {
          nibble.done = true;
          world.bobber.dip = 0.45;
          world.ripples.push({ x: world.bobber.x, y: VIEW.waterY + 4, r: 4, t: 0, max: 30 });
          sfx.nibble();
        }
      }
      if (world.waitT >= world.biteAt) {
        world.phase = 'bite';
        world.biteWindow = 0.9;
        world.bobber.dip = 1;
        world.flash = 0.7;
        splash(world, world.bobber.x, VIEW.waterY, 18, 0.9);
        say(world, 'BITE! Strike now!', 1.1);
        sfx.bite();
      }
      break;
    }
    case 'bite': {
      world.biteWindow -= dt;
      world.bobber.dip = 1;
      if (world.biteWindow <= 0) {
        say(world, 'It felt the hook and let go. The clock moves on.');
        world.stats.escaped += 1;
        finishCast(world);
      }
      break;
    }
    case 'reel':
      updateFight(world, dt, held);
      break;
    default:
      break;
  }
}

function updateFight(world, dt, held) {
  const fish = world.hooked;
  const line = gearTier(world, 'line');
  world.reeling = held;

  // The fish telegraphs, then runs. Reeling through a run is how lines snap.
  if (fish.warning > 0) {
    fish.warning -= dt;
    if (fish.warning <= 0) { fish.bursting = world.rng.range(0.7, 1.3); sfx.splash(); }
  } else if (fish.bursting > 0) {
    fish.bursting -= dt;
    fish.dist = clamp(fish.dist + dt * 0.055 * fish.species.fight, 0, 1.15);
    if (world.rng.chance(dt * 7)) splash(world, fish.x, VIEW.waterY, 6, 0.8);
  } else {
    fish.burstT -= dt * (0.6 + fish.stamina * 0.7);
    if (fish.burstT <= 0) {
      fish.warning = 0.45;
      fish.burstT = world.rng.range(1.8, 3.4) / Math.max(0.35, fish.stamina);
      say(world, 'It is gathering itself to run…', 1.4);
    }
  }

  const pull = fish.species.fight * (0.32 + fish.kg * 0.028) * (fish.bursting > 0 ? 1.9 : 1);
  if (held) {
    world.tension += dt * (0.7 + pull * 0.95);
    const gain = dt * 0.16 * line.reel * (world.tension > 0.3 && world.tension < 0.8 ? 1.35 : 0.8);
    fish.dist -= gain * (fish.bursting > 0 ? 0.25 : 1);
    fish.stamina = clamp(fish.stamina - dt * 0.09, 0.15, 1);
    if (world.rng.chance(dt * 16)) sfx.reelClick();
  } else {
    world.tension -= dt * 0.85;
    fish.dist = clamp(fish.dist + dt * 0.018 * fish.stamina, 0, 1.15);
    fish.stamina = clamp(fish.stamina + dt * 0.03, 0.15, 1);
  }
  world.tension = clamp(world.tension, 0, 1.15);
  fish.x = 400 + fish.dist * (world.bobber.x - 400);
  fish.leapT = Math.max(0, fish.leapT - dt);
  if (fish.bursting > 0 && world.rng.chance(dt * 1.4)) fish.leapT = 0.55;

  if (world.tension > line.tensionCap) {
    world.overT += dt;
    if (world.rng.chance(dt * 5)) sfx.strain();
    if (world.overT > 0.55) {
      say(world, 'The line snapped! Ease off when the needle is red.');
      world.stats.snapped += 1;
      world.shake = 8;
      sfx.snap();
      finishCast(world);
      return;
    }
  } else {
    world.overT = Math.max(0, world.overT - dt * 2);
  }

  if (world.tension < 0.08) {
    world.slackT += dt;
    if (world.slackT > 1.6) {
      say(world, 'Slack line — it shook the hook free.');
      world.stats.escaped += 1;
      finishCast(world);
      return;
    }
  } else {
    world.slackT = 0;
  }

  if (fish.dist <= 0.02) landFish(world);
}

function updateAmbient(world, dt) {
  for (const p of world.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
  }
  world.particles = world.particles.filter((p) => p.t < p.life && p.y < VIEW.waterY + 26);
  for (const r of world.ripples) { r.t += dt; r.r += dt * 52; }
  world.ripples = world.ripples.filter((r) => r.r < r.max);
  if (world.rng.chance(dt * 0.5)) {
    world.ripples.push({ x: world.rng.range(420, 1220), y: VIEW.waterY + world.rng.range(2, 30), r: 3, t: 0, max: world.rng.range(22, 44) });
  }
  for (const s of world.shadows) {
    s.x += s.speed * dt;
    s.phase += dt * 5;
    if (s.x < 300 || s.x > 1300) Object.assign(s, spawnShadow(world));
  }
}
