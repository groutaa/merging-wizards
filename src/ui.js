import { WIZ } from './data/wizards.js';
import { mergeResult, mergeSelected, startWave, summon } from './game.js';
import { setMessage, state } from './state.js';

const byId = id => document.getElementById(id);

function slotAtEvent(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * canvas.width / rect.width;
  const y = (event.clientY - rect.top) * canvas.height / rect.height;
  return state.slots.findIndex(slot => Math.hypot(slot.x - x, slot.y - y) < 60 * .55);
}

export function initializeUi() {
  const canvas = byId('game');
  byId('randomBtn').onclick = () => summon(['fire', 'ice', 'lightning'][Math.random() * 3 | 0], 30);
  document.querySelectorAll('[data-summon]').forEach(button => {
    button.onclick = () => summon(button.dataset.summon, 50);
  });
  byId('sellBtn').onclick = () => {
    const slot = state.slots[state.selected];
    if (!slot || !slot.wiz) return setMessage('בחר קוסם למכירה.');
    const refund = Math.floor(slot.wiz.invested * .7);
    state.gold += refund;
    setMessage('נמכר תמורת ' + refund + ' זהב.');
    slot.wiz = null;
  };
  byId('freezeBtn').onclick = () => {
    if (state.freezeCd > 0 || !state.waveActive) return setMessage('הקפאת הגל בקירור או שאין גל פעיל.');
    state.globalFreeze = 2;
    state.freezeCd = 45;
    setMessage('🧊 הגל קפא ל־2 שניות!');
  };
  byId('pauseBtn').onclick = event => {
    state.paused = !state.paused;
    event.target.textContent = state.paused ? '▶ המשך' : '⏸ הפסקה';
  };
  byId('speedBtn').onclick = event => {
    state.speedMul = state.speedMul === 1 ? 2 : 1;
    event.target.textContent = 'מהירות ×' + state.speedMul;
  };
  byId('waveBtn').onclick = startWave;

  canvas.onmousemove = event => {
    state.hover = slotAtEvent(event, canvas);
  };
  canvas.onmouseleave = () => {
    state.hover = -1;
  };
  canvas.onclick = event => {
    const index = slotAtEvent(event, canvas);
    if (index < 0) {
      state.selected = -1;
      return;
    }
    const slot = state.slots[index];
    if (state.selected >= 0 && state.selected !== index
      && state.slots[state.selected].wiz && slot.wiz) {
      const a = state.slots[state.selected].wiz;
      const b = slot.wiz;
      if (WIZ[a.type].merged || WIZ[b.type].merged) {
        setMessage('קוסם ממוזג לא מתמזג שוב.');
        state.selected = index;
        return;
      }
      if (!mergeResult(a.type, b.type)) {
        state.selected = index;
        return setMessage('לא ניתן למזג את שני הקוסמים האלה.');
      }
      mergeSelected(index);
      return;
    }
    state.selected = index;
    setMessage(slot.wiz
      ? WIZ[slot.wiz.type].icon + ' ' + WIZ[slot.wiz.type].name + ' נבחר. לחץ על קוסם בסיסי אחר למיזוג, או מכור.'
      : 'משבצת פנויה' + (slot.aff ? ' (' + ({ lava: '🌋', ice: '🧊', high: '⛰️' }[slot.aff]) + ')' : '') + ' נבחרה — זמן לכאן.');
  };
}
