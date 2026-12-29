import { draw } from './renderer.js';
import { update } from './game.js';
import { initializeUi } from './ui.js';
import { state } from './state.js';

initializeUi();

let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000) * state.speedMul;
  last = now;
  update(dt, document.getElementById('targeting').value);
  draw(now);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
