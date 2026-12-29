# Contribution and decision log

## Shared workflow

This is a shared Groutaa + Muwango project. Keep changes small and reviewable. Review every change before merge; do not merge unreviewed work. For balance work, change and review **one balance number at a time**, then play-test before proposing the next number. Separate structural refactors from balance changes.

## Decisions

- Keep the game deployable as a static site with native browser modules and no build step.
- Keep gameplay, the roster, and balance unchanged during structural refactors; no heroes or new features are in scope.
- Put authored content and balance in `src/data/`, simulation rules in `src/game.js`, rendering in `src/renderer.js`, and input wiring in `src/ui.js`.
- Treat `SPEC.md` as the approved design reference. Resolve any discrepancy between the prototype and the spec through the shared review process rather than changing balance implicitly.
