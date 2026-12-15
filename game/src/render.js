// SENJA HARBOR rendering: dusk backdrop, framed twin panels, green
// found-markers on both panels, and a HUD whose remaining-difference
// counter stays readable at thumbnail size.

import { paintScenePanel } from './paint.js';
import {
  PANEL, START_SECONDS, TOTAL_DIFFERENCES,
  currentScene, differencesLeft, formatClock,
} from './game.js';
import { SCENES } from './scenes.js';

const WIDTH = 1280;
const HEIGHT = 480;
const INK = '#fff7e8';
const MUTED = '#e8c9a8';
const FOUND_GREEN = '#2ee66b';

function duskBackdrop(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#241239');
  gradient.addColorStop(0.55, '#5e2750');
  gradient.addColorStop(1, '#a84a3e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // A low sun band behind the panels ties the whole frame to the dusk.
  const sun = ctx.createRadialGradient(640, 470, 40, 640, 470, 560);
  sun.addColorStop(0, 'rgba(255,179,107,0.5)');
  sun.addColorStop(1, 'rgba(255,179,107,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function centredText(ctx, text, cx, y, font, colour) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y);
}

function panelFrame(ctx, x) {
  ctx.fillStyle = '#1d1030';
  ctx.fillRect(x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14);
  ctx.strokeStyle = '#ffb36b';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14);
  ctx.strokeStyle = 'rgba(255,247,232,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 2, PANEL.y - 2, PANEL.w + 4, PANEL.h + 4);
}

function foundMarker(ctx, cx, cy, radius, pulse) {
  ctx.strokeStyle = FOUND_GREEN;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + pulse + 4, 0, Math.PI * 2);
  ctx.stroke();
  // A small tick badge at the top of the ring.
  ctx.fillStyle = FOUND_GREEN;
  ctx.beginPath();
  ctx.arc(cx, cy - radius - pulse, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0d3319';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - radius - pulse);
  ctx.lineTo(cx - 1, cy - radius - pulse + 4);
  ctx.lineTo(cx + 6, cy - radius - pulse - 4);
  ctx.stroke();
}

function drawPanels(ctx, game, nowMs) {
  const scene = currentScene(game);
  let shakeX = 0;
  if (nowMs < game.wrongFlashUntil) {
    shakeX = Math.sin(nowMs / 18) * 5;
  }
  ctx.save();
  ctx.translate(shakeX, 0);
  panelFrame(ctx, PANEL.leftX);
  panelFrame(ctx, PANEL.rightX);
  paintScenePanel(ctx, scene, 'left', PANEL.leftX, PANEL.y, PANEL.w, PANEL.h);
  paintScenePanel(ctx, scene, 'right', PANEL.rightX, PANEL.y, PANEL.w, PANEL.h);
  // Found markers and the hint ring appear on both panels at once.
  const pulse = Math.sin(nowMs / 240) * 2;
  for (const panelX of [PANEL.leftX, PANEL.rightX]) {
    for (const index of game.found) {
      const difference = scene.diffs[index];
      const shift = panelX === PANEL.rightX && difference.mode === 'shift' ? 22 : 0;
      foundMarker(
        ctx,
        panelX + difference.x * PANEL.w + shift,
        PANEL.y + difference.y * PANEL.h,
        difference.r + 6,
        index === game.lastFindIndex ? pulse : 0,
      );
    }
    if (game.hintIndex >= 0 && nowMs < game.hintUntil) {
      const difference = scene.diffs[game.hintIndex];
      ctx.strokeStyle = `rgba(255,209,102,${0.55 + Math.sin(nowMs / 90) * 0.4})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(panelX + difference.x * PANEL.w, PANEL.y + difference.y * PANEL.h,
        difference.r + 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
  if (nowMs < game.wrongFlashUntil) {
    ctx.fillStyle = 'rgba(230,57,70,0.16)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

function lanternTimer(ctx, game) {
  // The timer is a lantern whose flame shrinks and cools as time runs out.
  const fraction = Math.max(0, game.secondsLeft / START_SECONDS);
  const barX = 440;
  const barW = 400;
  ctx.fillStyle = 'rgba(29,16,48,0.75)';
  ctx.fillRect(barX, 66, barW, 14);
  const flame = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  flame.addColorStop(0, fraction > 0.3 ? '#ffd166' : '#e63946');
  flame.addColorStop(1, '#ff8c42');
  ctx.fillStyle = flame;
  ctx.fillRect(barX + 2, 68, (barW - 4) * fraction, 10);
  ctx.strokeStyle = '#ffb36b';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(barX, 66, barW, 14);
  centredText(ctx, `Lantern ${formatClock(game.secondsLeft)}`, 640, 56,
    'bold 21px Georgia, serif', fraction > 0.2 ? INK : '#ff8fa3');
}

function drawHud(ctx, game) {
  const scene = currentScene(game);
  centredText(ctx, 'SENJA HARBOR', 640, 26,
    'bold 30px Georgia, serif', INK);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = MUTED;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Scene ${game.sceneIndex + 1}/6 · ${scene.name}`, 36, 56);
  ctx.textAlign = 'right';
  ctx.fillText(
    `Score ${game.score}   Streak x${game.streak}   Hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(3 - game.hintsLeft)}`,
    1244, 56);
  lanternTimer(ctx, game);
  // The big remaining counter: the one number a thumbnail must carry.
  const left = differencesLeft(game);
  ctx.fillStyle = 'rgba(29,16,48,0.85)';
  const label = left === 1 ? '1 difference left' : `${left} differences left`;
  ctx.font = 'bold 34px Georgia, serif';
  const labelW = ctx.measureText(label).width + 44;
  ctx.beginPath();
  ctx.roundRect(640 - labelW / 2, 436, labelW, 40, 20);
  ctx.fill();
  ctx.strokeStyle = FOUND_GREEN;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  centredText(ctx, label, 640, 457, 'bold 34px Georgia, serif', '#b8ffd0');
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = MUTED;
  ctx.textAlign = 'left';
  ctx.fillText(game.message || 'Click either painting where they differ.', 36, 457);
  ctx.textAlign = 'right';
  ctx.fillText('H hint · P pause · R restart', 1244, 457);
  // Scene progress dots between the panels.
  for (let i = 0; i < SCENES.length; i += 1) {
    ctx.fillStyle = i < game.sceneIndex ? FOUND_GREEN
      : i === game.sceneIndex ? '#ffd166' : 'rgba(255,247,232,0.35)';
    ctx.beginPath();
    ctx.arc(640, 150 + i * 52, i === game.sceneIndex ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, game, nowMs) {
  const scene = SCENES[0];
  panelFrame(ctx, PANEL.leftX);
  panelFrame(ctx, PANEL.rightX);
  paintScenePanel(ctx, scene, 'left', PANEL.leftX, PANEL.y, PANEL.w, PANEL.h);
  paintScenePanel(ctx, scene, 'right', PANEL.rightX, PANEL.y, PANEL.w, PANEL.h);
  ctx.fillStyle = 'rgba(29,16,48,0.72)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  centredText(ctx, 'SENJA HARBOR', 640, 118,
    'bold 84px Georgia, serif', INK);
  centredText(ctx, 'two harbors, one dusk', 640, 172,
    'italic 30px Georgia, serif', '#ffd166');
  centredText(ctx,
    'Find 7 differences in each of 6 painted scenes — 42 in all.',
    640, 226, '24px Georgia, serif', INK);
  centredText(ctx,
    'Click either painting. 3 hints, a fading-lantern timer,',
    640, 262, '22px Georgia, serif', MUTED);
  centredText(ctx,
    'streak scoring and a scene-complete bonus.',
    640, 292, '22px Georgia, serif', MUTED);
  const blink = Math.sin(nowMs / 420) > -0.35;
  if (blink) {
    centredText(ctx, 'Press SPACE or click to set sail', 640, 362,
      'bold 28px Georgia, serif', '#b8ffd0');
  }
  centredText(ctx, 'H hint · P pause · R restart', 640, 412,
    '18px Georgia, serif', MUTED);
  void game;
}

function drawCompleteBanner(ctx, game) {
  drawPanels(ctx, game, 0);
  drawHud(ctx, game);
  ctx.fillStyle = 'rgba(29,16,48,0.78)';
  ctx.fillRect(290, 150, 700, 190);
  ctx.strokeStyle = FOUND_GREEN;
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 150, 700, 190);
  centredText(ctx, `${currentScene(game).name} complete!`, 640, 196,
    'bold 44px Georgia, serif', INK);
  centredText(ctx, `Scene bonus +${game.sceneBonus}   ·   Score ${game.score}`,
    640, 248, '26px Georgia, serif', '#ffd166');
  centredText(ctx, 'Press SPACE for the next scene', 640, 298,
    'bold 24px Georgia, serif', '#b8ffd0');
}

function drawEnd(ctx, game) {
  const scene = SCENES[5];
  panelFrame(ctx, PANEL.leftX);
  panelFrame(ctx, PANEL.rightX);
  paintScenePanel(ctx, scene, 'left', PANEL.leftX, PANEL.y, PANEL.w, PANEL.h);
  paintScenePanel(ctx, scene, 'right', PANEL.rightX, PANEL.y, PANEL.w, PANEL.h);
  ctx.fillStyle = 'rgba(29,16,48,0.8)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  centredText(ctx, game.timedOut ? 'The lantern faded…' : 'SENJA HARBOR',
    640, 104, 'bold 64px Georgia, serif', INK);
  centredText(ctx,
    game.timedOut
      ? 'Dusk wins this time. The harbor keeps its secrets.'
      : 'All six scenes solved. The dusk is yours.',
    640, 158, '26px Georgia, serif', '#ffd166');
  centredText(ctx, `Final score  ${game.score}`, 640, 224,
    'bold 48px Georgia, serif', '#b8ffd0');
  centredText(ctx,
    `Differences found ${game.foundTotal}/${TOTAL_DIFFERENCES}   ·   Best streak x${game.bestStreak}   ·   Time ${formatClock(game.elapsedSeconds)}`,
    640, 282, '25px Georgia, serif', INK);
  centredText(ctx, 'Press SPACE or click to sail again', 640, 352,
    'bold 27px Georgia, serif', '#ffd166');
}

export function renderGame(ctx, game, nowMs) {
  duskBackdrop(ctx);
  if (game.screen === 'title') {
    drawTitle(ctx, game, nowMs);
    return;
  }
  if (game.screen === 'end') {
    drawEnd(ctx, game);
    return;
  }
  if (game.screen === 'complete') {
    drawCompleteBanner(ctx, game);
    return;
  }
  drawPanels(ctx, game, nowMs);
  drawHud(ctx, game);
  if (game.paused) {
    ctx.fillStyle = 'rgba(29,16,48,0.7)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    centredText(ctx, 'Paused', 640, 220, 'bold 56px Georgia, serif', INK);
    centredText(ctx, 'Press P or ESC to resume', 640, 282,
      '24px Georgia, serif', MUTED);
  }
}
