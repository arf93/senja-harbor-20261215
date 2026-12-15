// SENJA HARBOR input: mouse clicks on either painting, plus keyboard
// controls (Space start/continue, H hint, P/Esc pause, R restart).

import { startVoyage, advanceScene, clickPanel, useHint } from './game.js';

export function attachInput(canvas, game) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    const nowMs = performance.now();
    if (game.screen === 'title' || game.screen === 'end') {
      startVoyage(game);
      return;
    }
    if (game.screen === 'complete') {
      advanceScene(game);
      return;
    }
    clickPanel(game, px, py, nowMs);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const nowMs = performance.now();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (game.screen === 'title' || game.screen === 'end') startVoyage(game);
      else if (game.screen === 'complete') advanceScene(game);
    } else if (key === 'h') {
      useHint(game, nowMs);
    } else if (key === 'p' || key === 'escape') {
      if (game.screen === 'play') game.paused = !game.paused;
    } else if (key === 'r') {
      startVoyage(game);
    }
  });
}
