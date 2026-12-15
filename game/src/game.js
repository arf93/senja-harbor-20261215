// SENJA HARBOR game state and rules.
// Six painted scenes, seven differences in each, 42 in total. Clicking
// either panel marks a difference; three hints for the whole voyage; a
// fading-lantern timer counts down from five minutes. Consecutive finds
// build a streak bonus, wrong clicks cost points and break the streak,
// and finishing a scene pays a scene-complete bonus.

import { SCENES, DIFFERENCES_PER_SCENE, TOTAL_DIFFERENCES } from './scenes.js';

export const PANEL = { y: 96, w: 568, h: 330, leftX: 36, rightX: 676 };
export const START_SECONDS = 300;
export const TOTAL_HINTS = 3;

const BASE_FIND_POINTS = 150;
const STREAK_STEP_POINTS = 40;
const WRONG_CLICK_PENALTY = 60;
const SCENE_COMPLETE_BONUS = 500;

export function createGame() {
  return {
    screen: 'title', // title | play | complete | end
    paused: false,
    sceneIndex: 0,
    found: new Set(),
    foundTotal: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: TOTAL_HINTS,
    hintIndex: -1,
    hintUntil: 0,
    secondsLeft: START_SECONDS,
    elapsedSeconds: 0,
    wrongFlashUntil: 0,
    lastFindAt: 0,
    lastFindIndex: -1,
    sceneBonus: 0,
    timedOut: false,
    message: '',
  };
}

export function currentScene(game) {
  return SCENES[game.sceneIndex];
}

export function differencesLeft(game) {
  return DIFFERENCES_PER_SCENE - game.found.size;
}

export function startVoyage(game) {
  const fresh = createGame();
  Object.assign(game, fresh);
  game.screen = 'play';
}

export function advanceScene(game) {
  if (game.sceneIndex >= SCENES.length - 1) {
    game.screen = 'end';
    return;
  }
  game.sceneIndex += 1;
  game.found = new Set();
  game.hintIndex = -1;
  game.screen = 'play';
}

// Map a canvas click to a panel-relative position, or null outside both.
export function panelPositionAt(px, py) {
  if (py < PANEL.y || py > PANEL.y + PANEL.h) return null;
  for (const panelX of [PANEL.leftX, PANEL.rightX]) {
    if (px >= panelX && px <= panelX + PANEL.w) {
      return { u: (px - panelX) / PANEL.w, v: (py - PANEL.y) / PANEL.h };
    }
  }
  return null;
}

// Register a click on either panel. Returns 'found', 'wrong' or 'ignored'.
export function clickPanel(game, px, py, nowMs) {
  if (game.screen !== 'play' || game.paused) return 'ignored';
  const position = panelPositionAt(px, py);
  if (!position) return 'ignored';
  const scene = currentScene(game);
  for (let i = 0; i < scene.diffs.length; i += 1) {
    if (game.found.has(i)) continue;
    const difference = scene.diffs[i];
    // A shifted object sits 44px right on the right panel; accept both
    // the original spot and the shifted spot as the same difference.
    const spots = difference.mode === 'shift'
      ? [difference.x, difference.x + 44 / PANEL.w]
      : [difference.x];
    for (const spotX of spots) {
      const dx = (position.u - spotX) * PANEL.w;
      const dy = (position.v - difference.y) * PANEL.h;
      if (Math.hypot(dx, dy) <= difference.r + 8) {
        game.found.add(i);
        game.foundTotal += 1;
        game.streak += 1;
        game.bestStreak = Math.max(game.bestStreak, game.streak);
        const streakBonus = (game.streak - 1) * STREAK_STEP_POINTS;
        game.score += BASE_FIND_POINTS + streakBonus;
        game.lastFindAt = nowMs;
        game.lastFindIndex = i;
        if (game.hintIndex === i) game.hintIndex = -1;
        game.message = streakBonus > 0
          ? `Found! Streak x${game.streak} (+${BASE_FIND_POINTS + streakBonus})`
          : `Found! (+${BASE_FIND_POINTS})`;
        if (game.found.size === DIFFERENCES_PER_SCENE) {
          game.sceneBonus = SCENE_COMPLETE_BONUS;
          game.score += SCENE_COMPLETE_BONUS;
          game.screen = game.sceneIndex >= SCENES.length - 1 ? 'end' : 'complete';
        }
        return 'found';
      }
    }
  }
  game.streak = 0;
  game.score = Math.max(0, game.score - WRONG_CLICK_PENALTY);
  game.wrongFlashUntil = nowMs + 380;
  game.message = `Not there. -${WRONG_CLICK_PENALTY} points, streak lost.`;
  return 'wrong';
}

export function useHint(game, nowMs) {
  if (game.screen !== 'play' || game.paused || game.hintsLeft <= 0) return false;
  const scene = currentScene(game);
  const remaining = scene.diffs
    .map((_, index) => index)
    .filter((index) => !game.found.has(index));
  if (remaining.length === 0) return false;
  game.hintsLeft -= 1;
  game.hintIndex = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintUntil = nowMs + 1600;
  game.message = 'The lantern glows near a difference...';
  return true;
}

export function tickGame(game, deltaSeconds) {
  if (game.screen !== 'play' || game.paused) return;
  game.elapsedSeconds += deltaSeconds;
  game.secondsLeft = Math.max(0, game.secondsLeft - deltaSeconds);
  if (game.secondsLeft <= 0) {
    game.timedOut = true;
    game.screen = 'end';
  }
}

export function formatClock(totalSeconds) {
  const whole = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export { TOTAL_DIFFERENCES };
