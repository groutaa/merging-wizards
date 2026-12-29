import { ENEMY } from './data/enemies.js';
import { AFF_ICON, COLS, PATH, ROWS, TILE } from './data/map.js';
import { MERGE_INFO, WIZ } from './data/wizards.js';
import { firstSeen, mergeResult, partnersOf, resultRange, waveComp, waveDesc, rangeOf, posAt } from './game.js';
import { message, state } from './state.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
let nextCache = '';
let previewCache = '';
let legendRendered = false;

function updateNextWave() {
  const number = state.wave + 1;
  const composition = waveComp(number);
  const byType = {};
  for (const [type, count] of composition) byType[type] = (byType[type] || 0) + count;
  const hpMultiplier = Math.pow(1.07, number - 1);
  const rewardMultiplier = Math.pow(1.03, number - 1);
  let total = 0;
  let hp = 0;
  let reward = 0;
  let livesThreat = 0;
  const chips = Object.entries(byType).map(([type, count]) => {
    const enemy = ENEMY[type];
    total += count;
    hp += count * enemy.hp * hpMultiplier * (type === 'boss' && number >= 20 ? 6500 / 1800 : 1);
    reward += count * Math.round(enemy.reward * rewardMultiplier);
    livesThreat += count * enemy.lives;
    const isNew = firstSeen(type) === number;
    return '<span class="chip" style="border-color:' + enemy.color + '">' + enemy.icon + ' ' + count
      + '× ' + enemy.name + ' · ' + enemy.badge + ' ' + enemy.trait + (isNew ? ' · <b>חדש!</b>' : '') + '</span>';
  }).join(' ');
  const counters = [...new Set(Object.keys(byType).map(type => ENEMY[type].counter))];
  const boss = byType.boss ? ' <span class="warn">⚠️ גל בוס!</span>' : '';
  const active = state.waveActive
    ? ' · <span class="warn">גל ' + state.wave + ' פעיל: ' + state.queue.length + ' בתור, '
      + state.enemies.length + ' על המסלול</span>'
    : '';
  const html = '<b>🌊 הגל הבא: ' + number + (number > 20 ? ' (אינסוף)' : '') + '</b>' + boss + active
    + '<br>' + chips
    + '<br>סה״כ ' + total + ' אויבים · ❤️ HP כולל ≈ ' + Math.round(hp).toLocaleString('he-IL')
    + ' · 🪙 תגמול ≈ ' + reward + ' · 💔 איום לחיים: ' + livesThreat
    + (byType.splitter ? ' · 🫧 מתפצלים יוסיפו ' + (byType.splitter * 2) + ' נחיל' : '')
    + '<br><span class="hint">מענים: ' + counters.join(' · ') + '</span>';
  if (html !== nextCache) {
    nextCache = html;
    document.getElementById('nextWave').innerHTML = html;
  }
}

function updatePreview() {
  let html = '';
  const slot = state.slots[state.selected];
  if (slot && slot.wiz && !WIZ[slot.wiz.type].merged) {
    const partners = partnersOf(state.selected);
    const wizard = WIZ[slot.wiz.type];
    if (!partners.length) {
      html = 'אין שותף מיזוג כרגע — זמן קוסם בסיסי נוסף. טווח ' + wizard.name + ': '
        + resultRange(slot, slot.wiz.type).toFixed(1);
    } else if (partners.includes(state.hover)) {
      const other = state.slots[state.hover];
      const otherWizard = WIZ[other.wiz.type];
      const type = mergeResult(slot.wiz.type, other.wiz.type);
      const result = WIZ[type];
      html = '🔮 <b>' + wizard.icon + ' ' + wizard.name + ' + ' + otherWizard.icon + ' ' + otherWizard.name
        + ' ← ' + result.icon + ' ' + result.name + '</b> · עלות 30🪙'
        + (state.gold < 30 ? ' (אין מספיק זהב!)' : '')
        + '<br>נזק ' + result.dmg + ' · קצב ' + result.rate + '/שנ׳ · טווח '
        + resultRange(other, type).toFixed(1)
        + ' (היה ' + resultRange(slot, slot.wiz.type).toFixed(1) + ' + '
        + resultRange(other, other.wiz.type).toFixed(1) + ')'
        + '<br>' + MERGE_INFO[type]
        + '<br>הקרבה: שני יורים ← אחד במשבצת השותף, משבצת ' + wizard.name
        + ' מתפנה. לחץ שוב לאישור המיזוג.';
    } else {
      const options = [...new Set(partners.map(index => mergeResult(slot.wiz.type, state.slots[index].wiz.type)))]
        .map(type => WIZ[type].icon + ' ' + WIZ[type].name).join(' · ');
      html = '✨ שותפי מיזוג מודגשים בירוק (' + partners.length + ') · תוצאות אפשריות: ' + options
        + ' · עלות 30🪙' + (state.gold < 30 ? ' (אין מספיק זהב)' : '')
        + '<br>רחף מעל שותף לתצוגת תוצאה והקרבה לפני הלחיצה השנייה.';
    }
  } else if (slot && slot.wiz) {
    html = WIZ[slot.wiz.type].icon + ' ' + WIZ[slot.wiz.type].name
      + ' ממוזג — לא מתמזג שוב · טווח ' + resultRange(slot, slot.wiz.type).toFixed(1);
  }
  if (html !== previewCache) {
    previewCache = html;
    document.getElementById('preview').innerHTML = html;
  }
}

function drawEnemy(enemy, now) {
  const position = posAt(enemy.dist);
  enemy.x = position.x;
  enemy.y = position.y;
  const definition = ENEMY[enemy.type];
  const hidden = definition.cloak && enemy.revealed <= 0;
  const radius = definition.r || 16;
  if (definition.fly) {
    context.globalAlpha = .3;
    context.fillStyle = '#000';
    context.beginPath();
    context.ellipse(enemy.x, enemy.y + 18, radius * .9, radius * .35, 0, 0, 7);
    context.fill();
    context.globalAlpha = 1;
    const flap = Math.sin(now / 90 + enemy.dist * 4) * 5;
    context.strokeStyle = definition.color;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(enemy.x - radius, enemy.y);
    context.quadraticCurveTo(enemy.x - radius - 9, enemy.y - 8 - flap, enemy.x - radius - 14, enemy.y + 2);
    context.moveTo(enemy.x + radius, enemy.y);
    context.quadraticCurveTo(enemy.x + radius + 9, enemy.y - 8 - flap, enemy.x + radius + 14, enemy.y + 2);
    context.stroke();
  }
  if (enemy.type === 'healer') {
    context.strokeStyle = 'rgba(123,228,149,.18)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(enemy.x, enemy.y, TILE * 1.5, 0, 7);
    context.stroke();
  }
  context.globalAlpha = hidden ? .35 : 1;
  context.fillStyle = definition.color;
  context.strokeStyle = '#14161f';
  context.lineWidth = 2;
  context.beginPath();
  if (enemy.type === 'armored' || enemy.type === 'boss') {
    const sides = enemy.type === 'boss' ? 8 : 6;
    for (let index = 0; index < sides; index++) {
      const angle = index / sides * Math.PI * 2 - Math.PI / 2;
      const pointRadius = radius * (enemy.type === 'boss' && index % 2 ? .82 : 1);
      index
        ? context.lineTo(enemy.x + Math.cos(angle) * pointRadius, enemy.y + Math.sin(angle) * pointRadius)
        : context.moveTo(enemy.x + Math.cos(angle) * pointRadius, enemy.y + Math.sin(angle) * pointRadius);
    }
    context.closePath();
  } else if (enemy.type === 'splitter') {
    context.arc(enemy.x - radius * .42, enemy.y, radius * .72, 0, 7);
    context.moveTo(enemy.x + radius * 1.14, enemy.y);
    context.arc(enemy.x + radius * .42, enemy.y, radius * .72, 0, 7);
  } else {
    context.arc(enemy.x, enemy.y, radius, 0, 7);
  }
  context.fill();
  context.stroke();
  if (hidden) {
    context.strokeStyle = 'rgba(255,255,255,.8)';
    context.setLineDash([4, 4]);
    context.lineWidth = 2;
    context.beginPath();
    context.arc(enemy.x, enemy.y, radius + 4, 0, 7);
    context.stroke();
    context.setLineDash([]);
  }
  if (enemy.type === 'regen' && enemy.burnT <= 0) {
    context.strokeStyle = '#d6ffd6';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(enemy.x, enemy.y, radius + 4, now / 300, now / 300 + 4.2);
    context.stroke();
  }
  if (enemy.type === 'healer') {
    context.strokeStyle = '#eaffea';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(enemy.x, enemy.y, radius + 3 + Math.sin(now / 250) * 1.5, 0, 7);
    context.stroke();
  }
  if (enemy.type === 'runner') {
    context.strokeStyle = 'rgba(255,255,255,.75)';
    context.lineWidth = 2;
    for (const offset of [-6, 0, 6]) {
      context.beginPath();
      context.moveTo(enemy.x - radius - 11, enemy.y + offset);
      context.lineTo(enemy.x - radius - 3, enemy.y + offset);
      context.stroke();
    }
  }
  context.font = (enemy.type === 'boss' ? 24 : enemy.type === 'swarm' ? 13 : 17) + 'px serif';
  context.fillText(enemy.frozen > 0 || state.globalFreeze > 0 ? '🧊' : definition.icon, enemy.x, enemy.y);
  context.globalAlpha = 1;
  if (enemy.type !== 'swarm' && enemy.type !== 'runner') {
    const label = definition.badge + ' ' + definition.trait;
    context.font = '10px sans-serif';
    const width = context.measureText(label).width + 10;
    context.fillStyle = 'rgba(16,18,28,.88)';
    context.strokeStyle = definition.color;
    context.lineWidth = 1.5;
    context.beginPath();
    context.roundRect(enemy.x - width / 2, enemy.y + radius + 3, width, 15, 7);
    context.fill();
    context.stroke();
    context.fillStyle = '#fff';
    context.fillText(label, enemy.x, enemy.y + radius + 11);
  }
  const status = (enemy.slowT > 0 && enemy.frozen <= 0 ? '❄️' : '')
    + (enemy.burnT > 0 ? '🔥' : '')
    + (definition.cloak && enemy.revealed > 0 ? '👁️' : '')
    + (enemy.immune > 0 && enemy.frozen <= 0 ? '🛡️' : '');
  if (status) {
    context.font = '11px serif';
    context.fillText(status, enemy.x, enemy.y - radius - 13);
  }
  const barWidth = enemy.type === 'boss' ? 52 : 34;
  context.fillStyle = '#222';
  context.fillRect(enemy.x - barWidth / 2, enemy.y - radius - 9, barWidth, 5);
  context.fillStyle = enemy.hp / enemy.maxHp > .35 ? '#7be495' : '#ff8a8a';
  context.fillRect(enemy.x - barWidth / 2, enemy.y - radius - 9,
    barWidth * Math.max(0, enemy.hp / enemy.maxHp), 5);
  if (enemy.type === 'boss' || enemy.type === 'armored') {
    context.font = 'bold 10px sans-serif';
    context.fillStyle = '#fff';
    context.fillText(Math.ceil(enemy.hp) + '', enemy.x, enemy.y + radius + 30);
  }
}

function updateLegend() {
  if (legendRendered) return;
  document.getElementById('legend').innerHTML = '<b>מקרא אויבים:</b> '
    + Object.values(ENEMY).map(enemy => '<span class="chip" style="border-color:' + enemy.color + '">'
      + enemy.icon + ' ' + enemy.name + ' · ' + enemy.badge + ' ' + enemy.trait + '</span>').join(' ');
  legendRendered = true;
}

export function draw(now) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#3d435c';
  context.lineWidth = 1;
  for (let column = 0; column <= COLS; column++) {
    context.beginPath();
    context.moveTo(column * TILE, 0);
    context.lineTo(column * TILE, canvas.height);
    context.stroke();
  }
  for (let row = 0; row <= ROWS; row++) {
    context.beginPath();
    context.moveTo(0, row * TILE);
    context.lineTo(canvas.width, row * TILE);
    context.stroke();
  }
  context.strokeStyle = '#6b543a';
  context.lineWidth = TILE * .72;
  context.lineJoin = 'round';
  context.beginPath();
  PATH.forEach(([x, y], index) => index
    ? context.lineTo(x * TILE, y * TILE)
    : context.moveTo(x * TILE, y * TILE));
  context.stroke();
  context.font = '20px serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  state.slots.forEach((slot, index) => {
    context.fillStyle = index === state.selected ? '#ffe9a8' : '#31364d';
    context.beginPath();
    context.arc(slot.x, slot.y, 24, 0, 7);
    context.fill();
    if (slot.wiz) {
      context.strokeStyle = WIZ[slot.wiz.type].color;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(slot.x, slot.y, 24, 0, 7);
      context.stroke();
      context.fillText(WIZ[slot.wiz.type].icon, slot.x, slot.y - 6);
      context.fillStyle = '#fff';
      context.font = '11px sans-serif';
      context.fillText(WIZ[slot.wiz.type].name, slot.x, slot.y + 14);
      context.font = '20px serif';
    } else if (slot.aff) {
      context.fillText(AFF_ICON[slot.aff], slot.x, slot.y);
    }
  });
  if (state.selected >= 0 && state.slots[state.selected].wiz) {
    const slot = state.slots[state.selected];
    context.strokeStyle = 'rgba(255,255,255,.35)';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(slot.x, slot.y, rangeOf(slot), 0, 7);
    context.stroke();
    const pulse = 27 + Math.sin(now / 220) * 3;
    for (const index of partnersOf(state.selected)) {
      const partner = state.slots[index];
      const type = mergeResult(slot.wiz.type, partner.wiz.type);
      context.strokeStyle = state.gold < 30 ? '#ff8a8a' : '#8be28b';
      context.lineWidth = index === state.hover ? 5 : 3;
      context.beginPath();
      context.arc(partner.x, partner.y, index === state.hover ? 30 : pulse, 0, 7);
      context.stroke();
      context.font = '15px serif';
      context.fillText(WIZ[type].icon, partner.x + 20, partner.y - 20);
      context.font = '20px serif';
      if (index === state.hover) {
        context.strokeStyle = 'rgba(139,226,139,.65)';
        context.lineWidth = 2;
        context.setLineDash([6, 5]);
        context.beginPath();
        context.arc(partner.x, partner.y, resultRange(partner, type) * TILE, 0, 7);
        context.stroke();
        context.setLineDash([]);
      }
    }
  }
  for (const shot of state.shots) {
    context.strokeStyle = shot.color;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(shot.x1, shot.y1);
    context.lineTo(shot.x2, shot.y2);
    context.stroke();
  }
  for (const enemy of state.enemies) drawEnemy(enemy, now);
  updateLegend();
  updateNextWave();
  updatePreview();
  document.getElementById('hud').textContent = '❤️ ' + state.lives + '   🪙 ' + state.gold
    + '   🌊 גל ' + state.wave + (state.waveActive ? ' (פעיל)' : '')
    + '   הבא: ' + waveDesc(state.wave + 1) + (state.freezeCd > 0 ? '   🧊 קירור ' + Math.ceil(state.freezeCd) : '');
  document.getElementById('msg').textContent = message;
  document.getElementById('waveBtn').disabled = state.waveActive || state.over;
  document.getElementById('freezeBtn').disabled = state.freezeCd > 0 || !state.waveActive;
}
