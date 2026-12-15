// SENJA HARBOR boot: canvas setup, the animation loop, and deterministic
// screenshot states. The ?shot= states are real game states (same render
// path, fixed score/timer/found set) so screenshots show the true game:
//   ?shot=title    title screen over the harbor paintings
//   ?shot=harbor   Lantern Harbor mid-hunt, 3 found, 4 left
//   ?shot=market   Morning Market mid-hunt, 3 found, 4 left
//   ?shot=train    Night Train mid-hunt, 3 found, 4 left
//   ?shot=complete scene-complete banner with the bonus
//   ?shot=end      final score screen, 42/42

import { createGame, startVoyage } from './game.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const game = createGame();

function applyShotState(shot) {
  if (shot === 'title') return;
  startVoyage(game);
  const midHunt = (sceneIndex, found) => {
    game.sceneIndex = sceneIndex;
    game.found = new Set(found);
    game.foundTotal = sceneIndex * 7 + found.length;
    game.score = 1250 + sceneIndex * 1600;
    game.streak = 3;
    game.bestStreak = 3;
    game.hintsLeft = 2;
    game.secondsLeft = 212;
    game.elapsedSeconds = 88;
    game.lastFindIndex = found[found.length - 1];
    game.message = 'Found! Streak x3 (+230)';
  };
  if (shot === 'harbor') midHunt(0, [0, 1, 3]);
  else if (shot === 'market') midHunt(1, [0, 3, 5]);
  else if (shot === 'train') midHunt(2, [1, 2, 4]);
  else if (shot === 'complete') {
    midHunt(0, [0, 1, 2, 3, 4, 5, 6]);
    game.score = 2380;
    game.sceneBonus = 500;
    game.screen = 'complete';
  } else if (shot === 'end') {
    game.sceneIndex = 5;
    game.found = new Set([0, 1, 2, 3, 4, 5, 6]);
    game.foundTotal = 42;
    game.score = 11460;
    game.bestStreak = 9;
    game.elapsedSeconds = 247;
    game.screen = 'end';
  }
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShotState(shot);
attachInput(canvas, game);

let previousMs = performance.now();
function frame(nowMs) {
  const deltaSeconds = Math.min(0.1, (nowMs - previousMs) / 1000);
  previousMs = nowMs;
  if (!shot) {
    // In shot mode the clock is frozen so screenshots are deterministic.
    if (game.screen === 'play' && !game.paused) {
      game.elapsedSeconds += deltaSeconds;
      game.secondsLeft = Math.max(0, game.secondsLeft - deltaSeconds);
      if (game.secondsLeft <= 0) {
        game.timedOut = true;
        game.screen = 'end';
      }
    }
  }
  renderGame(ctx, game, shot ? 1200 : nowMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
