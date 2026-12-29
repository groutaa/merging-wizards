import { ENEMY } from './data/enemies.js';
import { PATH, TILE } from './data/map.js';
import { MERGE, WIZ } from './data/wizards.js';
import { WAVES } from './data/waves.js';
import { setMessage, state } from './state.js';

const segments = [];
let pathLength = 0;
for (let i = 0; i < PATH.length - 1; i++) {
  const [a, b] = [PATH[i], PATH[i + 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  segments.push({ a, b, length, start: pathLength });
  pathLength += length;
}

export function posAt(distance) {
  const d = Math.max(0, Math.min(pathLength, distance));
  for (const segment of segments) {
    if (d <= segment.start + segment.length || segment === segments[segments.length - 1]) {
      const t = segment.length ? (d - segment.start) / segment.length : 0;
      return {
        x: (segment.a[0] + (segment.b[0] - segment.a[0]) * t) * TILE,
        y: (segment.a[1] + (segment.b[1] - segment.a[1]) * t) * TILE,
      };
    }
  }
  return { x: 0, y: 0 };
}

export function waveComp(number) {
  return number <= 20
    ? WAVES[number]
    : [['runner', 16, .4], ['armored', 6, .9], ['flyer', 8, .6],
      ['regen', 5, .9], ['cloaked', 8, .6], ['healer', 2, 1.4]];
}

export function waveDesc(number) {
  if (number > 20) return 'אינסוף — הכול מעורב, חזק יותר';
  return waveComp(number).map(([type, count]) => count + ' ' + ENEMY[type].name).join(' + ');
}

export function firstSeen(type) {
  for (let number = 1; number <= 20; number++) {
    if (WAVES[number].some(([enemyType]) => enemyType === type)) return number;
  }
  return 99;
}

export function summon(type, cost) {
  if (state.over) return;
  const index = state.selected >= 0 && !state.slots[state.selected].wiz
    ? state.selected
    : state.slots.findIndex(slot => !slot.wiz);
  if (index < 0) return setMessage('אין משבצת פנויה — מזג או מכור קוסם.');
  if (state.gold < cost) return setMessage('אין מספיק זהב.');
  state.gold -= cost;
  state.slots[index].wiz = { type, cd: 0, invested: cost };
  state.selected = index;
  setMessage(WIZ[type].icon + ' ' + WIZ[type].name + ' זומן. לחץ עליו ואז על קוסם בסיסי אחר כדי למזג (30).');
}

export function startWave() {
  if (state.waveActive || state.over) return;
  state.wave++;
  state.waveActive = true;
  state.queue = [];
  for (const [type, count, gap] of waveComp(state.wave)) {
    for (let i = 0; i < count; i++) state.queue.push({ type, gap });
  }
  state.spawnTimer = 0;
  setMessage('גל ' + state.wave + ': ' + waveDesc(state.wave));
}

export function spawn(type, distance) {
  const base = ENEMY[type];
  const hpMultiplier = Math.pow(1.07, state.wave - 1)
    * (type === 'boss' && state.wave >= 20 ? 6500 / 1800 : 1);
  state.enemies.push({
    type,
    hp: base.hp * hpMultiplier,
    maxHp: base.hp * hpMultiplier,
    dist: distance || 0,
    reward: Math.round(base.reward * Math.pow(1.03, state.wave - 1)),
    slow: 0,
    slowT: 0,
    frozen: 0,
    immune: 0,
    burn: 0,
    burnT: 0,
    revealed: 0,
    healCd: 0,
  });
}

export function mergeResult(a, b) {
  if (!a || !b || WIZ[a].merged || WIZ[b].merged) return null;
  return MERGE[a + '+' + b] || null;
}

export function partnersOf(index) {
  const slot = state.slots[index];
  if (!slot || !slot.wiz || WIZ[slot.wiz.type].merged) return [];
  return state.slots.map((_, i) => i)
    .filter(i => i !== index && state.slots[i].wiz
      && mergeResult(slot.wiz.type, state.slots[i].wiz.type));
}

export function resultRange(slot, type) {
  let range = WIZ[type].range;
  if (slot.aff === 'high' && /lightning|chain|shatter|plasma/.test(type)) range += .6;
  return range;
}

export function mergeSelected(index) {
  const selected = state.slots[state.selected];
  const target = state.slots[index];
  const a = selected.wiz;
  const b = target.wiz;
  if (WIZ[a.type].merged || WIZ[b.type].merged) {
    setMessage('קוסם ממוזג לא מתמזג שוב.');
    state.selected = index;
    return;
  }
  if (state.gold < 30) {
    setMessage('מיזוג עולה 30 זהב.');
    return;
  }
  state.gold -= 30;
  const type = MERGE[a.type + '+' + b.type];
  target.wiz = { type, cd: 0, invested: a.invested + b.invested + 30 };
  selected.wiz = null;
  state.selected = index;
  setMessage('✨ מיזוג! נוצר ' + WIZ[type].icon + ' ' + WIZ[type].name + ' — התמחות עם ויתור.');
}

function damage(enemy, amount, source) {
  if (enemy.hp <= 0) return;
  let dealt = Math.max(1, amount - (ENEMY[enemy.type].armor || 0));
  if (source === 'shatter' && (enemy.slowT > 0 || enemy.frozen > 0)) dealt *= 1.5;
  enemy.hp -= dealt;
  if (enemy.hp <= 0) {
    state.gold += enemy.reward;
    if (enemy.type === 'splitter') {
      spawn('swarm', enemy.dist);
      spawn('swarm', Math.max(0, enemy.dist - .4));
    }
  }
}

function applySlow(enemy, percent, duration) {
  enemy.slow = Math.min(.6, Math.max(enemy.slow, percent));
  enemy.slowT = Math.max(enemy.slowT, duration);
}

export function fire(slot, target) {
  const wizard = WIZ[slot.wiz.type];
  let amount = wizard.dmg;
  if (slot.aff === 'lava' && /fire|eruption|steam|plasma/.test(slot.wiz.type)) amount *= 1.25;
  state.shots.push({ x1: slot.x, y1: slot.y, x2: target.x, y2: target.y, color: wizard.color, t: .15 });
  const type = slot.wiz.type;
  if (type === 'ice') {
    damage(target, amount, type);
    applySlow(target, slot.aff === 'ice' ? .45 : .3, 1.5);
  } else if (type === 'freeze') {
    damage(target, amount, type);
    if (target.immune <= 0) {
      target.frozen = ENEMY[target.type] === ENEMY.boss ? .35 : .7;
      target.immune = 2.5;
    }
  } else if (type === 'eruption') {
    for (const enemy of [...state.enemies]) {
      if (!ENEMY[enemy.type].fly && Math.hypot(enemy.x - target.x, enemy.y - target.y) < TILE * 1.1) {
        damage(enemy, amount, type);
        enemy.dist = Math.max(0, enemy.dist - .25);
      }
    }
  } else if (type === 'chain' || type === 'lightning') {
    let current = target;
    const hit = new Set();
    let nextDamage = amount;
    const jumps = type === 'chain' ? 4 : 2;
    for (let jump = 0; jump < jumps && current; jump++) {
      hit.add(current);
      damage(current, nextDamage, type);
      current.revealed = 3;
      state.shots.push({
        x1: current.x, y1: current.y, x2: current.x, y2: current.y,
        color: wizard.color, t: .15,
      });
      nextDamage *= .7;
      current = state.enemies
        .filter(enemy => enemy.hp > 0 && !hit.has(enemy))
        .sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y)
          - Math.hypot(b.x - target.x, b.y - target.y))
        .find(enemy => Math.hypot(enemy.x - target.x, enemy.y - target.y) < TILE * 2);
    }
  } else if (type === 'steam') {
    damage(target, amount, type);
    target.burn = 7;
    target.burnT = 3;
    applySlow(target, .4, 1.5);
    target.revealed = 4;
  } else if (type === 'fire') {
    damage(target, amount, type);
    target.burn = 4;
    target.burnT = 2;
  } else if (type === 'plasma') {
    damage(target, amount, type);
    for (const enemy of [...state.enemies]) {
      if (enemy !== target && Math.hypot(enemy.x - target.x, enemy.y - target.y) < TILE * .8) {
        damage(enemy, 10, type);
      }
    }
  } else {
    damage(target, amount, type);
  }
}

export function rangeOf(slot) {
  let range = WIZ[slot.wiz.type].range;
  if (slot.aff === 'high' && /lightning|chain|shatter|plasma/.test(slot.wiz.type)) range += .6;
  return range * TILE;
}

export function update(dt, targetingMode) {
  if (state.paused || state.over) return;
  state.freezeCd = Math.max(0, state.freezeCd - dt);
  state.globalFreeze = Math.max(0, state.globalFreeze - dt);
  if (state.queue.length) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const queued = state.queue.shift();
      spawn(queued.type);
      state.spawnTimer = queued.gap;
    }
  }
  for (const enemy of state.enemies) {
    const position = posAt(enemy.dist);
    enemy.x = position.x;
    enemy.y = position.y;
    enemy.immune = Math.max(0, enemy.immune - dt);
    enemy.revealed = Math.max(0, enemy.revealed - dt);
    if (enemy.burnT > 0) {
      enemy.burnT -= dt;
      enemy.hp -= enemy.burn * dt;
      if (enemy.hp <= 0 && !enemy.counted) {
        enemy.counted = 1;
        state.gold += enemy.reward;
      }
    }
    if (enemy.type === 'regen' && enemy.burnT <= 0) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + 6 * dt);
    }
    if (enemy.type === 'healer') {
      enemy.healCd -= dt;
      if (enemy.healCd <= 0) {
        enemy.healCd = 1;
        for (const other of state.enemies) {
          if (other !== enemy && other.hp > 0
            && Math.hypot(other.x - enemy.x, other.y - enemy.y) < TILE * 1.5) {
            other.hp = Math.min(other.maxHp, other.hp + 8);
          }
        }
      }
    }
    if (enemy.frozen > 0) enemy.frozen -= dt;
    else if (state.globalFreeze <= 0) {
      if (enemy.slowT > 0) enemy.slowT -= dt;
      else enemy.slow = 0;
      const slowResistance = enemy.type === 'boss' ? .5 : 1;
      enemy.dist += ENEMY[enemy.type].speed * (1 - enemy.slow * slowResistance) * dt;
    }
    if (enemy.dist >= pathLength && enemy.hp > 0) {
      enemy.hp = 0;
      enemy.leaked = 1;
      state.lives -= ENEMY[enemy.type].lives;
      setMessage('💔 ' + ENEMY[enemy.type].name + ' עבר! נשארו ' + state.lives + ' חיים.');
      if (state.lives <= 0) {
        state.over = true;
        setMessage('☠️ נגמרו החיים בגל ' + state.wave + '. רענן כדי לשחק שוב.');
      }
    }
  }
  state.enemies = state.enemies.filter(enemy => enemy.hp > 0);
  for (const slot of state.slots) {
    if (!slot.wiz) continue;
    slot.wiz.cd -= dt;
    if (slot.wiz.cd > 0) continue;
    const inRange = state.enemies.filter(enemy => {
      if (ENEMY[enemy.type].cloak && enemy.revealed <= 0
        && Math.hypot(enemy.x - slot.x, enemy.y - slot.y) > rangeOf(slot)) return false;
      if (slot.wiz.type === 'eruption' && ENEMY[enemy.type].fly) return false;
      return Math.hypot(enemy.x - slot.x, enemy.y - slot.y) <= rangeOf(slot);
    });
    if (!inRange.length) continue;
    inRange.sort((a, b) => targetingMode === 'strong' ? b.hp - a.hp
      : targetingMode === 'fast' ? ENEMY[b.type].speed - ENEMY[a.type].speed : b.dist - a.dist);
    fire(slot, inRange[0]);
    slot.wiz.cd = 1 / WIZ[slot.wiz.type].rate;
  }
  state.shots = state.shots.filter(shot => (shot.t -= dt) > 0);
  if (state.waveActive && !state.queue.length && !state.enemies.length && !state.over) {
    state.waveActive = false;
    const bonus = 20 + state.wave;
    state.gold += bonus;
    setMessage(state.wave >= 20
      ? '🏆 ניצחת את גל 20! אפשר להמשיך לאינסוף. בונוס ' + bonus + ' זהב.'
      : '✅ גל ' + state.wave + ' הושלם! בונוס ' + bonus + ' זהב. הבא: ' + waveDesc(state.wave + 1));
  }
}
