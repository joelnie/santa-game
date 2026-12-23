# Santa's Snowball Run

A single-level, keyboard-controlled winter platformer. Clear the eight purple puffs before Santa loses his three hearts. The characters, village, sky and snow are drawn locally with Three.js and Canvas; no external asset service is needed.

## Run locally

Use Node.js 22.13+ or 24 LTS, npm and a desktop browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm test` for the fixed-step gameplay checks. `npm run build` type-checks the project and produces `dist/`; `npm run preview` serves that production build locally.

## Play

| Key | Action |
| --- | --- |
| A / D or left / right arrows | Move and face that direction |
| Space | Jump through a roof and land on top |
| X | Throw snow, or kick a nearby frozen puff in the direction Santa faces |
| R | Restart immediately, including after a win or loss |
| P or Esc | Pause or resume |
| M | Toggle sound |

Hold X to throw repeatedly. Three hits turn a puff into a snowball. Move close and press or keep holding X to kick it. Start by freezing the first puff from the spawn point, then walk right while holding X to send it through the other two ground patrols. A kick scores 100 points; the same roll earns another 200 for its first target, 400 for the next, and so on. Balls can fall off roofs and keep rolling on lower paths.

Jump from the ground onto any lower roof, then use the overlap to reach the two upper roofs. Walk off an edge to drop. Touching an active puff costs one heart; Santa flashes while briefly protected.
