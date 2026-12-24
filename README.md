# NeoWorms

A Worms-style artillery game for the browser: 2–8 teams take turns, on one computer or online
(milestone 5). See [ROADMAP.md](ROADMAP.md) for where it's headed.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). The menu has two tabs:

- **This computer**: hot-seat. Pick teams, worms per team, turn time, worm health, when sudden
  death starts, and the map.
- **Online**: host a game (you get a 4-letter room code and an invite link) or join one with a
  code. Each player is one team (up to 8); the host picks the settings and starts the match.

Online play needs the relay. To try it on one machine (e.g. two browser tabs), run it too:

```bash
npm run dev:server
```

To play with friends over the internet, deploy the relay once (it's a free Cloudflare Worker),
then point the game at it:

```bash
cd server
npx wrangler login
npm run deploy
```

The deploy prints the relay's address, e.g. `neoworms-relay.<you>.workers.dev`. Put it in
`client/.env.local` as `VITE_RELAY_HOST=neoworms-relay.<you>.workers.dev` (see
`client/.env.example`) and restart `npm run dev`. Everyone playing needs the same setting.

For now, online play has some limits:

- **Everyone runs the game themselves** with `npm run dev`. The game isn't hosted anywhere yet,
  and a hosted build has our own maps and the generated ones (Worms Revolution maps stay local).
- **Reloading the page drops you out of an online match.** Rejoining a match in progress isn't
  supported yet; the others carry on and your turns are skipped.

Other scripts: `npm test` (simulation tests), `npm run typecheck`, `npm run build`,
`npm run maps` (rebuild the map PNGs after editing their SVGs).

## Controls

Two sets, picked under **Your controls** in the menu (Esc during a match). The choice is
saved in the browser; online, each player has their own.

### Modern (WASD + mouse)

| Key | Action |
|---|---|
| A D | walk; steer the jump, parachute or sheep; swing on the rope |
| W S | climb / descend on the rope; W: jet pack up |
| Mouse | aim, the rope too: any direction, standing or in the air |
| Left click | fire the selected weapon (hold to charge), shoot the rope / let go; Air Strike, Teleport, Girder: use it there |
| Left click with the Homing Missile | first click sets the target, then hold to fire; Q moves the target |
| Space | jump (tap twice quickly: backflip); on the rope: let go |
| Right click / E | weapon panel (WASD or mouse to choose) |
| Q / Tab | Toggle |
| F on the rope, parachute or jet pack | AltFire |

The other keys (fuse, Quick Select, zoom, pan, menus) are the same as below. A standing worm faces
the mouse, so that's also the way it jumps unless A or D is held.

### Classic (arrows + Space)

Worms Revolution's PC defaults.

| Key | Action |
|---|---|
| ← → | walk |
| ↑ ↓ | aim |
| Left Shift | jump (tap twice quickly: backflip) |
| ← → in the air | steer the jump |
| Backspace | backflip (an extra shortcut, not in WR) |
| Space | fire the selected weapon (hold to charge the bazooka and thrown bombs) |
| Right Shift / right click | weapon panel (arrows or mouse to choose, Space, Enter or click to pick) |
| F1–F5 / F6–F10 | Quick Select: pick from a weapon row / utility row of the panel without opening it; press again for the next in the row |
| 1–5 | fuse in seconds for the grenade, cluster and banana bombs |
| Tab | Toggle: cycle the fuse, flip the air strike's direction, turn the girder, or pick the next worm for Worm Select |
| Click the map | Air Strike, Teleport or Girder: use it there. Homing Missile: set its target (then Space to fire) |
| Space with a gun | Shotgun: two shots (Space again for the second); Uzi: a burst of 25 bullets. ↑ ↓ aim and ← → turn between shots |
| Space with a sheep out | Sheep: blow it up. Super Sheep: take off, ← → steer, Space again to blow it up. The turn goes on until it does |
| Space with a utility | Parachute: open / close (it also opens by itself on a long fall; ← → steer). Jet Pack: on / off (↑ ← → fly while there's fuel). Skip Go: end the turn. Surrender: give up. Worm Select: start picking, Tab for the next worm, Space again to switch |
| Space with the rope | shoot the rope / let go / shoot again mid-air |
| Rope aim | standing: only the upper half (ahead to straight up); in the air after letting go: ← up-left 45°, → up-right 45°, ↑ straight up |
| ← → on rope | swing |
| ↑ ↓ on rope | climb / descend |
| Enter on the rope, parachute or jet pack | AltFire: drop the selected grenade, cluster or banana bomb, petrol bomb, holy hand grenade, dynamite or mine |
| Mouse wheel | zoom |
| Right drag / Alt + drag | pan |
| Esc | menu: pause, resume, new match |
| T | show/hide the map picker and tuning sliders |
| H | show/hide help |

The map and seed are kept in the URL (e.g. `?map=rope-gym&seed=1234`), so a reload keeps the
same map and you can share a link to a map you like.

## Match rules

- A random team goes first, then teams take turns; each team cycles through its worms. A turn
  lasts the turn time.
- Using a weapon (not the ninja rope) leaves 3 seconds of retreat time to get away; you can still
  move and swing on the rope, but not fire again.
- Getting hurt during your own turn ends it.
- A worm brought to 0 HP stays until the turn ends, then blows up (which can hurt its neighbours).
- Weapons (menu option): **Standard** gives each team limited ammo for the big weapons, and some
  only become available after a few of the team's turns (cluster 3, banana 1 from turn 3,
  dynamite 2 from turn 2, mines 3, old woman 1 from turn 4, air strike 1 from turn 3, bat 1).
  **Unlimited** has everything from the start. The panel shows what's left (∞ for unlimited)
  and how many turns until a weapon is ready.
- No air strikes on cave maps (Grotto, Deep Caverns, Cavern, Rope Gym): there's no sky to call
  them in from.
- The next turn starts once everything has stopped moving: grenades gone off, worms landed.
- Wind changes every turn and pushes bazooka shells.
- Sudden death: after the set time the water rises at the end of every turn.
- The last team with worms standing wins.

## Maps

The menu groups the maps by how many teams they're made for:

| For 2–4 teams (2000 × 1000) | For 5–8 teams (3000 × 1400) |
|---|---|
| **Grotto**: a cave with a stalactite roof, bunkers in a central mound, pits to the water | **Deep Caverns**: two side chambers and a great hall with a lake, joined by a window and a tunnel |
| **Spires**: rock spires in the sea, mushroom caps, a sagging natural bridge | **Seven Isles**: a hook island, a mesa and an islet each side of a volcano |
| **Strata**: three shelves on columns, gaps to drop grenades through | **Twin Keeps**: two stone castles, a village, a watchtower bridge over the moat |
| **Twin Isles**: two islands across a strait, a keystone rock over it | |

Every one of them is the same on both sides, and worms start in mirrored pairs: with an even
number of teams, each worm has an enemy worm starting in the same spot on the other side. Mines
are placed the same way. See [docs/maps.md](docs/maps.md) for how they're made and how to add
your own.

Besides these and the generated maps, any PNG in `client/maps/` becomes a map: dark pixels are
air, anything else is ground (green- or blue-tinted ground is drawn as stone).

Worms Revolution level outlines can be used locally: copy the `08_maps/*.png` files from your
own export into `client/maps/wr/`. That folder is git-ignored and only the dev server serves it, so the
files never end up in git or in a production build (they're Team17's, for personal use only).
Online, a Worms Revolution map only works if every player has it.

These maps used to go in `maps/wr/` at the top of the repo. If you set them up before the move
to `client/`, move the folder: `mv maps/wr client/maps/wr` (on Windows:
`move maps\wr client\maps\wr`).
See [docs/wr-reference.md](docs/wr-reference.md) for what else we took from the game.

## Tuning

Press **T** for live sliders (rope, gravity, jumps, explosions). Changes are saved in your
browser; **Copy values** copies just the ones you changed, ready to paste into a chat or into
`src/sim/constants.ts` to make them the defaults.

## Layout

npm workspaces: `npm install` at the root installs everything.

- `client/`: the game (Vite + Phaser).
  - `maps/small/`, `maps/large/`: our maps, an SVG source and the PNG built from it
    (`scripts/build-maps.ts`).
  - `src/sim/`: game simulation and match rules in plain TypeScript (terrain, map generation,
    worm physics, ninja rope, weapons, turns). No Phaser imports, unit-tested in `*.test.ts`.
  - `src/sim/constants.ts`: physics tuning values; `src/sim/weapons.ts`: weapons and blasts.
  - `src/game/`: Phaser scene, views, HUD and menus.
  - `src/net/`: online play (room connection, sending and playing back game frames).
- `server/`: the relay, a Cloudflare Worker with one Durable Object per room. It only forwards
  messages; the game runs in the players' browsers.
- `shared/`: message types used by both.
