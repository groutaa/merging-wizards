# Architecture and extension guide

The game is a static, browser-native ES module application. It has no bundler, framework, or runtime dependency.

## Module map

- `index.html` owns the page structure and Hebrew UI copy.
- `src/main.js` wires the UI and runs the animation/update loop.
- `src/data/` contains balance and content data:
  - `wizards.js`: wizard stats, merge pairings, and merge descriptions.
  - `enemies.js`: enemy stats, traits, display metadata, and counters.
  - `waves.js`: the 20 authored wave compositions.
  - `map.js`: path, tile dimensions, build slots, and terrain affinities.
- `src/state.js` owns the mutable run state and current status message.
- `src/game.js` implements summoning, merging, wave spawning, combat effects, targeting, and simulation updates.
- `src/renderer.js` draws the canvas and refreshes the HUD, wave preview, merge preview, and enemy legend.
- `src/ui.js` attaches input handlers to the existing page controls and canvas.
- `tests/game-smoke.test.js` exercises summoning/merging and wave spawning without a browser.

## Changing balance

Change an existing wizard, enemy, map, or wave value only in its corresponding `src/data/` file. Combat rules that apply those values live in `src/game.js`; presentation belongs in `src/renderer.js`. Keep all changes in-scope with `SPEC.md`, preserve gameplay unless an approved balance change explicitly says otherwise, and review the relevant combinations (for example armor with damage and rate, or wave composition with reward).

The refactor keeps the original prototype's runtime values and behavior. If an existing prototype value differs from the approved design target in `SPEC.md`, do not silently reconcile it as part of a structural change; record a proposal and review one balance number at a time.

## Adding content

### Enemy

1. Add its stats and display fields to `src/data/enemies.js` (including a readable icon/color, trait, and counter).
2. Add it to one or more compositions in `src/data/waves.js`.
3. Extend `src/game.js` only for new mechanics such as healing, splitting, armor, or status effects; extend `src/renderer.js` only for a distinctive visual treatment.
4. Add or update a smoke test and the manual play checklist.

### Wizard

1. Add its definition to `src/data/wizards.js`.
2. Add its combat behavior to `fire()` in `src/game.js`, following the existing effect branches.
3. Add its button and styling to `index.html` only if it is a summonable base wizard; ensure targeting, range, merge preview, and sale behavior continue to work.
4. Add a focused test for the behavior. The current roster and merge set remain the only approved ones; this guide does not authorize adding more.

### Merge

1. Add the resulting wizard's stats to `WIZ` and both input orders to `MERGE` in `src/data/wizards.js`.
2. Add its trade-off text to `MERGE_INFO`.
3. Implement its combat behavior in `fire()` in `src/game.js`. Keep merge cost, investment/refund handling, and slot placement unchanged unless an approved balance decision explicitly changes them.
4. Verify the pre-merge preview and both orders of the pair.

### Wave

Edit the `[enemyType, count, spawnGapSeconds]` entries in `src/data/waves.js`. The simulation, preview, reward scaling, and authored wave sequence are wired through that data. If wave structure needs a new mechanic, implement it explicitly in `src/game.js` and cover it with a test.

## Validation and deployment

- Run `npm test` for the lightweight simulation smoke tests.
- Serve the repository root over HTTP (for example, `python3 -m http.server 8000`) and use the manual checklist in `README.md`.
- Cloudflare Pages can publish the repository root directly: no build command, framework preset, or dependency installation is required.
