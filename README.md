# קוסמים מתמזגים — Merging Wizards

Small Hebrew tower-defense prototype by Groutaa and Muwango. The current game has no heroes; the merge system is the focus. See [`SPEC.md`](SPEC.md) for the approved design.

## Run locally

No install or build is needed. Serve the repository root over HTTP so browser ES modules load correctly:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Any static HTTP server works; opening `index.html` through `file://` is not supported because browsers restrict module imports there.

## Deploy to Cloudflare Pages

Connect the repository to Cloudflare Pages and use:

- **Framework preset:** None
- **Build command:** leave empty
- **Build output directory:** `.` (repository root)

The deployment is the HTML page and native JavaScript modules as-is. There is no build step.

## Development

Run the lightweight game-logic smoke tests with Node.js 18 or later:

```sh
npm test
```

Architecture, balance locations, and extension steps are in [`ARCHITECTURE.md`](ARCHITECTURE.md). Shared contribution workflow and decisions are in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Manual gameplay checklist

1. Load the page and confirm the HUD, next-wave preview, canvas, enemy legend, summon controls, and merge help appear.
2. Summon two compatible basic wizards, hover a partner to inspect the preview, and merge; confirm the result occupies the partner's slot and costs 30 gold.
3. Try an incompatible pair and a merged wizard; neither should merge.
4. Start a wave; confirm enemies spawn, wizards attack, the wave ends, and its completion reward is added.
5. During an active wave, test pause/resume, ×2 speed, target priorities, sell/refund, and the 2-second freeze plus cooldown.
6. Check that enemies leak lives, the game-over state disables starting another wave, and refresh restarts the run.
