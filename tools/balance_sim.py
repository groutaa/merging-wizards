#!/usr/bin/env python3
"""Merging Wizards pressure model v3, reconciled with combat simulation.

Changes vs v2 (per coverage-reconciliation.md, Bargi 2026-12-29):
- Board cap: invested gold capped at 1200 (13 merged + 1 base, 14 slots).
- Raw DPS calibrated to measured full board ~170, not 286/568.
- Exact code wave compositions/EHP waves 1-20 (code HP scaling, flagged as bug).
- Wave-dependent measured useful-damage coverage, not flat 0.40.
- Healing/regen as additional dynamic EHP where measured.
- Gold-sink parameter: excess gold converts to raw DPS at archmage efficiency.
- Boss exposure handled separately (long path, slow boss).

This is still an aggregate pressure model, not combat simulation.
Pressure = required DPS / (raw board DPS * coverage).
"""
from dataclasses import dataclass

BOARD_CAP_GOLD = 1200
FULL_BOARD_RAW = 170.0  # measured 165-176
PATH_TILES = 31.5  # code; spec says 24, undecided

@dataclass
class Wave:
    n: int
    comp: str
    ehp: float          # exact code EHP
    reward: float
    coverage: float     # measured useful-damage coverage (waves 10-20); assumed earlier
    heal_ehp: float = 0 # measured healing/regen extra EHP (main seed)
    exposure: float = 40 # seconds enemies are meaningfully exposed

# Exact code waves/EHP/rewards from reconciliation report.
# Coverage measured waves 10-20; waves 1-9 assumed 0.45 (unmeasured, flagged).
# Exposure: spawn span + path traversal, boss waves longer.
WAVES = [
 Wave(1,"8 runner",288,32,0.45,0,30),
 Wave(2,"12 runner",462,48,0.45,0,32),
 Wave(3,"20 swarm",321,40,0.50,0,35),
 Wave(4,"10 runner,10 swarm",613,60,0.48,0,35),
 Wave(5,"3 armored,8 runner",928,73,0.45,0,40),
 Wave(6,"30 swarm",589,60,0.55,0,35),
 Wave(7,"4 armored,1 healer",960,62,0.42,0,45),
 Wave(8,"16 runner,2 armored",1375,104,0.48,0,40),
 Wave(9,"12 swarm,8 runner,3 flyer",1041,103,0.45,0,40),
 Wave(10,"boss,3 healer",3750,244,0.196,156,78),
 Wave(11,"10 flyer",984,90,0.311,0,35),
 Wave(12,"8 splitter",1650,64,0.426,0,38),
 Wave(13,"8 flyer,12 runner",1874,152,0.541,0,38),
 Wave(14,"6 regen",1590,96,0.424,301,40),
 Wave(15,"10 cloaked",1547,140,0.497,0,38),
 Wave(16,"6 armored,2 healer,16 swarm",3377,182,0.513,1719,50),
 Wave(17,"8 flyer,6 cloaked,6 splitter",3980,232,0.613,0,48),
 Wave(18,"6 regen,8 cloaked",3601,228,0.555,650,48),
 Wave(19,"14 runner,5 armored,6 flyer,2 healer,6 cloaked",6841,385,0.700,1823,55),
 Wave(20,"boss,20 swarm,3 healer",25388,406,0.277,0,85),
]

def invested_by_wave():
    """Cumulative gold available before each wave, perfect play, excl early-call."""
    gold = 120.0
    out = {}
    for w in WAVES:
        out[w.n] = gold
        gold += w.reward + 20 + w.n
    return out

def raw_dps(invested, sink_efficiency=0.0):
    """Calibrated raw DPS. Board portion saturates at cap.
    Excess gold only helps via sink_efficiency: fraction of archmage value.
    Archmage reference: ~180 gold buys roughly +8 raw DPS net concentration
    (3.2x base concentrated vs 3.6x two L2; frees slot for ~9.6 more)."""
    board = min(invested, BOARD_CAP_GOLD)
    raw = FULL_BOARD_RAW * (board / BOARD_CAP_GOLD) ** 0.65
    excess = max(0.0, invested - BOARD_CAP_GOLD)
    raw += sink_efficiency * excess * (8.0 / 180.0)
    return raw

def pressure(w, invested, cov_scale=1.0, sink=0.0):
    req = (w.ehp + w.heal_ehp) / w.exposure
    eff = raw_dps(invested, sink) * w.coverage * cov_scale
    return req / eff

def main():
    inv = invested_by_wave()
    print("| Wave | EHP+heal | Invested | Board | Raw | Cov | P@0.85cov | P@meas | P@1.15cov | P@sink |")
    print("|---|---|---|---|---|---|---|---|---|---|")
    for w in WAVES:
        i = inv[w.n]
        print(f"| {w.n} | {w.ehp+w.heal_ehp:.0f} | {i:.0f} | {min(i,BOARD_CAP_GOLD):.0f} | "
              f"{raw_dps(i):.0f} | {w.coverage:.3f} | {pressure(w,i,0.85):.2f} | "
              f"{pressure(w,i):.2f} | {pressure(w,i,1.15):.2f} | {pressure(w,i,1.0,1.0):.2f} |")
    print()
    print("Notes: waves 1-9 coverage assumed; boss EHP uses code scaling (bug vs spec);")
    print("heal EHP measured main seed only; sink = full archmage efficiency on excess gold.")

if __name__ == "__main__":
    main()
