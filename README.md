# Santa's Snowball Run

A keyboard-controlled winter platformer. Take Santa through 12 linked stretches of snowy rooftops, from Lantern Lane to Polar Summit. You have three hearts for the entire journey. The characters, village, sky and snow are drawn locally with Three.js and Canvas; no external asset service is needed.

**[Download the offline game](https://raw.githubusercontent.com/joelnie/santa-game/gh-pages/Santas-Snowball-Run.zip)**, unzip it, then open `Santas-Snowball-Run.html` in a desktop browser. No server or installation required.

## Run locally

Use Node.js 22.13+ or 24 LTS, npm and a desktop browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm test` for the fixed-step gameplay checks. `npm run build` type-checks the project and produces `dist/`; `npm run preview` serves that production build locally.

To also create the portable file, run `npm run build:offline` after the web build. To package the single file on macOS or Linux, run `zip -j dist/Santas-Snowball-Run.zip dist/Santas-Snowball-Run.html`.

## Play

| Key | Action |
| --- | --- |
| Left / right arrows | Move and face that direction |
| Up arrow | Jump through a roof and land on top |
| Down arrow | Drop through the roof under your feet, one tier at a time |
| Space | Throw snow, or kick a nearby frozen puff in the direction Santa faces |
| R | Restart immediately, including after a win or loss |
| P or Esc | Pause to see the local top five, or resume |
| M | Toggle sound |

Hold Space to throw repeatedly. Three hits turn a puff into a snowball. Move close and press or keep holding Space to kick it. Start by freezing the first puff from the spawn point, then walk right while holding Space to send it through the other two ground patrols. A kick scores 100 points; the same roll earns another 200 for its first target, 400 for the next, and so on. Balls can fall off roofs and keep rolling on lower paths.

Clear every puff, then run right along the ground to enter the next section. Your hearts and points carry over. Touching an active puff costs one heart; Santa flashes while briefly protected. Later sections have tighter jumps, faster patrols and more puffs. From section six onward, frozen puffs shake before thawing, so kick quickly. Clear Polar Summit to win.

Your best score is always visible. The top five scoring runs are saved as you play, once per run, in this browser's local storage for this site. No account is needed. If storage is blocked the board lasts only for the current page.
