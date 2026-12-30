# Merging Wizards — Balance model v3 (reconciled)

Pressure model aligned to Bargi's coverage-reconciliation report (2026-12-29).
Aggregate model, not combat simulation. No balance numbers changed.

## What changed vs v2
- Board cap: invested gold capped at 1200 (14 slots); excess gold is dead without a sink.
- Raw DPS calibrated to measured full board ~170 (was 286 at cap, 568 by wave 19).
- Exact code wave compositions/EHP waves 1-20.
- Wave-dependent measured coverage (boss10 0.196, flyers11 0.311, wave19 0.700);
  waves 1-9 coverage assumed 0.45-0.55, unmeasured.
- Healing/regen as measured extra EHP (wave16 +1719, wave19 +1823, wave18 +650).
- Gold-sink parameter: excess gold converts at archmage efficiency in P@sink column.
- Boss exposure separate and longer; boss pressure still not directly comparable
  because measured coverage uses endogenous wave duration and code boss HP is
  inflated vs spec (3309/23507 vs 1800/6500, known bug).

## Results (pressure at measured coverage)
- Waves 11-15: 0.48-0.66 — breather, not empty. Matches reconciliation 0.46-0.61.
- Waves 16-19: 0.80-1.32 before sink — the wall. Matches empirical collapse.
- With full gold sink: wave16 0.99, wave17 0.64, wave18 0.72, wave19 0.96.
  But P@sink is an optimistic bound, not a forecast: it assumes every excess
  gold converts at +8 raw per 180, ignoring escalating archmage price
  (180/270/360/450) and slot-refill cost.
- Partial sink efficiency 0 / 0.25 / 0.50 / 0.75 / 1.00:
  wave16 1.17/1.12/1.07/1.03/0.99; wave17 0.80/0.75/0.71/0.67/0.64;
  wave18 0.94/0.87/0.81/0.76/0.72; wave19 1.32/1.21/1.11/1.03/0.96.
  A partial sink softens the wall gradually; waves 16 and 19 stay above
  1.00 until near-full efficiency. Sink alone does not save the wall.
- Boss waves remain dominated by the HP-scaling bug; do not tune around them.

## Sensitivity
Coverage scale 0.85 / 1.00 / 1.15 in simulator output. Mid-game stays
breather and 16-19 stays wall across the range; conclusion is not a
coverage assumption artifact.

## Open
- Fix code HP scaling to spec before tuning boss numbers.
- Archmage mechanical definition still needed before sink test.
- Waves 1-9 coverage unmeasured.
- Path length 31.5 code vs 24 spec undecided; exposure assumes code.
