import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeSelected, startWave, summon, update } from '../src/game.js';
import { state } from '../src/state.js';

function resetGame() {
  state.gold = 120;
  state.lives = 20;
  state.wave = 0;
  state.speedMul = 1;
  state.paused = false;
  state.over = false;
  state.slots.forEach(slot => { slot.wiz = null; });
  state.enemies = [];
  state.shots = [];
  state.queue = [];
  state.spawnTimer = 0;
  state.waveActive = false;
  state.selected = -1;
  state.hover = -1;
  state.freezeCd = 0;
  state.globalFreeze = 0;
}

test('summoning and merging retains an occupied partner slot and combines the investment', () => {
  resetGame();
  state.gold = 150;
  summon('fire', 50);
  const first = state.selected;
  summon('ice', 50);
  const second = state.selected;

  state.selected = first;
  mergeSelected(second);

  assert.equal(state.slots[first].wiz, null);
  assert.equal(state.slots[second].wiz.type, 'steam');
  assert.equal(state.slots[second].wiz.invested, 130);
  assert.equal(state.gold, 20);
});

test('starting a wave queues its enemies and the game loop spawns the first one', () => {
  resetGame();
  startWave();

  assert.equal(state.wave, 1);
  assert.equal(state.waveActive, true);
  assert.equal(state.queue.length, 8);

  update(.01, 'first');

  assert.equal(state.enemies.length, 1);
  assert.equal(state.enemies[0].type, 'runner');
  assert.equal(state.queue.length, 7);
});
