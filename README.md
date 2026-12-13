# Dawnbell Lake

![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/johnson007385/dawnbell-lake-fishing/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/johnson007385/dawnbell-lake-fishing/reward.svg)

An entry for the make.fun bounty [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

A quiet lake, a drowned chapel bell, and fish worth reading. Dawnbell Lake
is a complete fishing game that runs offline in a desktop browser from its
own static files — no build step, no network, no image or audio files:
every scene is canvas paths and every sound is synthesised.

![Dawnbell Lake at dusk, a Bellfin Trout on the line](screenshots/1-cover.jpg)

## How to play

- **1 / 2 / 3** — choose a spot: Reed Shallows, the Sunken Bell, or Lantern Deep.
- **Q / W / E** — choose bait: worm, honey corn, or a glow grub.
- **Hold SPACE or mouse** — charge the cast; release to throw. Land inside
  the spot's sweet zone for faster, rarer bites.
- **Read the bobber** — nibbles tease with small dips; strike only when the
  real bite pulls it under and the lake shouts BITE.
- **Hold to reel, ease off when it runs** — keep the tension needle out of
  the red or the line snaps; let it go slack and the hook shakes free.
- The clock moves with every cast: dawn, noon, dusk, night — and which
  species are awake changes with the light. Nine original species, from the
  Pebble Minnow to the legendary Mist Sturgeon.
- Every catch is counted in the day log with its weight and worth. Spend
  the coins in the tackle shop (**B**) on rods, line and lures that change
  the cast and the fight, then ring the dawn bell for tomorrow.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

Screenshot scenes are reproducible: `?shot=cover&seed=1`, `?shot=play&seed=1`,
`?shot=shop&seed=1`, `?shot=catch&seed=1` (see `shots.json`).

## Layout

- `game/` — the playable game: `index.html` plus one module per job in
  `game/src/` (`config`, `world`, `scene`, `hud`, `fish-art`, `audio`,
  `input`, `shots`, `random`, `main`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output folder and writes `dossier.json` with the kit's vendored library.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `screenshots/` — four real renders of the game (cover first).

MIT licensed. Built for the make.fun bounty linked above.
