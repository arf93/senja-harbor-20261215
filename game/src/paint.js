// Procedural painting for SENJA HARBOR.
// Each scene is drawn from layered shapes: a dusk gradient sky, distant
// silhouettes, mid-ground buildings or landforms, foreground detail, and
// finally the seven difference objects from scenes.js. The left panel
// draws every difference in its "a" state; the right panel applies the
// change. Nothing here is random at paint time: a seeded generator keeps
// stars, rain and snow identical between the two panels and between runs,
// so the only visual differences are the seven intended ones.

function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function skyGradient(ctx, scene, x, y, w, h) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  const stops = scene.sky;
  for (let i = 0; i < stops.length; i += 1) {
    gradient.addColorStop(i / (stops.length - 1), stops[i]);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
}

function disc(ctx, cx, cy, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function roof(ctx, x, y, w, rise, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 4, y);
  ctx.lineTo(x + w / 2, y - rise);
  ctx.lineTo(x + w + 4, y);
  ctx.closePath();
  ctx.fill();
}

function litWindow(ctx, x, y, w, h, colour) {
  box(ctx, x - 2, y - 2, w + 4, h + 4, '#241a33');
  box(ctx, x, y, w, h, colour);
  box(ctx, x + w / 2 - 1, y, 2, h, 'rgba(36,26,51,0.55)');
}

function house(ctx, x, baseY, w, h, wall, roofColour, windowColour) {
  box(ctx, x, baseY - h, w, h, wall);
  roof(ctx, x, baseY - h, w, h * 0.42, roofColour);
  litWindow(ctx, x + w * 0.16, baseY - h * 0.72, w * 0.2, h * 0.24, windowColour);
  litWindow(ctx, x + w * 0.62, baseY - h * 0.72, w * 0.2, h * 0.24, windowColour);
  box(ctx, x + w * 0.4, baseY - h * 0.4, w * 0.2, h * 0.4, '#2b1e3a');
}

function pineTree(ctx, cx, baseY, height, colour) {
  box(ctx, cx - 3, baseY - height * 0.18, 6, height * 0.18, '#4a3220');
  ctx.fillStyle = colour;
  for (let tier = 0; tier < 3; tier += 1) {
    const tierW = height * (0.52 - tier * 0.13);
    const tierY = baseY - height * (0.14 + tier * 0.26);
    ctx.beginPath();
    ctx.moveTo(cx - tierW / 2, tierY);
    ctx.lineTo(cx, tierY - height * 0.34);
    ctx.lineTo(cx + tierW / 2, tierY);
    ctx.closePath();
    ctx.fill();
  }
}

function lanternGlow(ctx, cx, cy, r, colour) {
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 2.6);
  glow.addColorStop(0, 'rgba(255,209,102,0.55)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  box(ctx, cx - 1, cy - r - 12, 2, 12, '#241a33');
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.72, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,53,15,0.65)';
  ctx.lineWidth = 1.4;
  for (const offset of [-0.42, 0, 0.42]) {
    ctx.beginPath();
    ctx.ellipse(cx + offset * r, cy, r * 0.3, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, cx - r * 0.4, cy - r - 3, r * 0.8, 4, '#7c2d12');
  box(ctx, cx - r * 0.4, cy + r - 1, r * 0.8, 4, '#7c2d12');
}

function flagOnPole(ctx, cx, cy, colour) {
  box(ctx, cx - 1.5, cy - 26, 3, 52, '#241a33');
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(cx + 2, cy - 28);
  ctx.quadraticCurveTo(cx + 26, cy - 34, cx + 46, cy - 21);
  ctx.quadraticCurveTo(cx + 26, cy - 10, cx + 2, cy - 8);
  ctx.closePath();
  ctx.fill();
}

function crate(ctx, cx, cy, size, colour) {
  box(ctx, cx - size / 2, cy - size / 2, size, size, colour);
  ctx.strokeStyle = 'rgba(74,44,18,0.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - size / 2 + 2, cy - size / 2 + 2, size - 4, size - 4);
  ctx.beginPath();
  ctx.moveTo(cx - size / 2, cy - size / 2);
  ctx.lineTo(cx + size / 2, cy + size / 2);
  ctx.moveTo(cx + size / 2, cy - size / 2);
  ctx.lineTo(cx - size / 2, cy + size / 2);
  ctx.stroke();
}

function starShape(ctx, cx, cy, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function flower(ctx, cx, cy, colour) {
  box(ctx, cx - 1.5, cy, 3, 26, '#2e6b4f');
  for (let petal = 0; petal < 6; petal += 1) {
    const angle = (petal * Math.PI) / 3;
    disc(ctx, cx + Math.cos(angle) * 9, cy - 6 + Math.sin(angle) * 9, 7, colour);
  }
  disc(ctx, cx, cy - 6, 6, '#ffe8a3');
}

function drawDifferenceObject(ctx, difference, cx, cy, colour) {
  switch (difference.kind) {
    case 'lantern': lanternGlow(ctx, cx, cy, 15, colour); break;
    case 'flag': flagOnPole(ctx, cx, cy, colour); break;
    case 'crate': crate(ctx, cx, cy, 36, colour); break;
    case 'star': starShape(ctx, cx, cy, 14, colour); break;
    case 'window': litWindow(ctx, cx - 17, cy - 20, 34, 40, colour); break;
    case 'sail':
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 44);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx + 38, cy + 16);
      ctx.closePath();
      ctx.fill();
      box(ctx, cx - 2, cy - 48, 4, 70, '#3b2a1e');
      break;
    case 'buoy':
      disc(ctx, cx, cy, 15, colour);
      box(ctx, cx - 15, cy - 4, 30, 8, '#f4f1de');
      disc(ctx, cx, cy - 18, 5, '#ffd166');
      break;
    case 'awning':
      for (let stripe = 0; stripe < 6; stripe += 1) {
        ctx.fillStyle = stripe % 2 === 0 ? colour : '#f4f1de';
        ctx.beginPath();
        ctx.moveTo(cx - 48 + stripe * 16, cy - 12);
        ctx.lineTo(cx - 40 + stripe * 16, cy - 30);
        ctx.lineTo(cx - 24 + stripe * 16, cy - 30);
        ctx.lineTo(cx - 32 + stripe * 16, cy - 12);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'basket':
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 8);
      ctx.lineTo(cx + 24, cy - 8);
      ctx.lineTo(cx + 17, cy + 20);
      ctx.lineTo(cx - 17, cy + 20);
      ctx.closePath();
      ctx.fill();
      disc(ctx, cx - 12, cy - 14, 9, '#e63946');
      disc(ctx, cx + 2, cy - 18, 9, '#f08a4b');
      disc(ctx, cx + 15, cy - 13, 9, '#06d6a0');
      break;
    case 'sign':
      box(ctx, cx - 3, cy - 6, 6, 34, '#3b2a1e');
      box(ctx, cx - 30, cy - 30, 60, 26, colour);
      ctx.strokeStyle = '#241a33';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - 30, cy - 30, 60, 26);
      disc(ctx, cx, cy - 17, 7, '#e86a4e');
      break;
    case 'flowerpot':
      ctx.fillStyle = '#a8542e';
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy);
      ctx.lineTo(cx + 18, cy);
      ctx.lineTo(cx + 13, cy + 26);
      ctx.lineTo(cx - 13, cy + 26);
      ctx.closePath();
      ctx.fill();
      flower(ctx, cx - 8, cy - 8, colour);
      flower(ctx, cx + 10, cy - 14, colour);
      break;
    case 'moon':
      disc(ctx, cx, cy, 20, colour);
      disc(ctx, cx - 7, cy - 5, 4, 'rgba(160,150,130,0.5)');
      disc(ctx, cx + 6, cy + 7, 3, 'rgba(160,150,130,0.5)');
      break;
    case 'wheel':
      disc(ctx, cx, cy, 19, '#241a33');
      disc(ctx, cx, cy, 13, colour);
      disc(ctx, cx, cy, 5, '#241a33');
      break;
    case 'flower': flower(ctx, cx, cy, colour); break;
    case 'umbrella':
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 34, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      box(ctx, cx - 1.5, cy + 4, 3, 34, '#241a33');
      break;
    case 'bird':
      ctx.strokeStyle = colour;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 13, cy, 13, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(cx + 13, cy, 13, Math.PI * 1.05, Math.PI * 1.85);
      ctx.stroke();
      break;
    case 'stone':
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - 6, cy - 4, 10, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'sun':
      disc(ctx, cx, cy, 24, colour);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let ray = 0; ray < 8; ray += 1) {
        const angle = (ray * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * 30, cy + Math.sin(angle) * 30);
        ctx.lineTo(cx + Math.cos(angle) * 40, cy + Math.sin(angle) * 40);
        ctx.stroke();
      }
      break;
    case 'blanket':
      box(ctx, cx - 30, cy - 16, 60, 32, colour);
      box(ctx, cx - 30, cy - 4, 60, 7, '#f4f1de');
      box(ctx, cx - 6, cy - 16, 9, 32, '#ffd166');
      break;
    case 'snowman':
      disc(ctx, cx, cy + 14, 19, colour);
      disc(ctx, cx, cy - 14, 13, colour);
      disc(ctx, cx - 4, cy - 17, 2.2, '#241a33');
      disc(ctx, cx + 4, cy - 17, 2.2, '#241a33');
      ctx.fillStyle = '#f08a4b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx + 15, cy - 9);
      ctx.lineTo(cx, cy - 7);
      ctx.closePath();
      ctx.fill();
      box(ctx, cx - 12, cy - 30, 24, 5, '#e63946');
      box(ctx, cx - 8, cy - 42, 16, 13, '#e63946');
      break;
    case 'pine': pineTree(ctx, cx, cy + 34, 78, colour); break;
    default: disc(ctx, cx, cy, 14, colour); break;
  }
}

function paintHarborBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(1103);
  for (let i = 0; i < 46; i += 1) {
    disc(ctx, x + rand() * w, y + rand() * h * 0.42, 1.4, 'rgba(255,243,176,0.8)');
  }
  disc(ctx, x + w * 0.5, y + h * 0.52, 34, '#ffb36b');
  ctx.fillStyle = '#3a2560';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.58);
  ctx.lineTo(x + w * 0.24, y + h * 0.4);
  ctx.lineTo(x + w * 0.46, y + h * 0.58);
  ctx.lineTo(x + w * 0.72, y + h * 0.44);
  ctx.lineTo(x + w, y + h * 0.58);
  ctx.lineTo(x + w, y + h * 0.66);
  ctx.lineTo(x, y + h * 0.66);
  ctx.closePath();
  ctx.fill();
  house(ctx, x + w * 0.05, y + h * 0.66, 74, 92, '#5e3a6e', '#33204d', '#ffd166');
  house(ctx, x + w * 0.42, y + h * 0.66, 88, 112, '#7a4460', '#3d2140', '#ffe8a3');
  house(ctx, x + w * 0.78, y + h * 0.66, 70, 84, '#4d3a75', '#2b1e4d', '#ffd166');
  box(ctx, x, y + h * 0.66, w, h * 0.34, '#173a4d');
  for (let i = 0; i < 34; i += 1) {
    const rx = x + rand() * w;
    const ry = y + h * (0.7 + rand() * 0.26);
    box(ctx, rx, ry, 14 + rand() * 26, 2.4, 'rgba(255,179,107,0.4)');
  }
  // Moored boats: hulls, masts and small sails either side of the diff sail.
  for (const bx of [0.1, 0.6, 0.86]) {
    const cx = x + w * bx;
    const cy = y + h * 0.78;
    ctx.fillStyle = '#6b3a2a';
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy);
    ctx.lineTo(cx + 42, cy);
    ctx.lineTo(cx + 28, cy + 18);
    ctx.lineTo(cx - 28, cy + 18);
    ctx.closePath();
    ctx.fill();
    box(ctx, cx - 2, cy - 58, 4, 58, '#3b2a1e');
    ctx.fillStyle = '#e8dcc3';
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy - 54);
    ctx.lineTo(cx + 4, cy - 4);
    ctx.lineTo(cx + 34, cy - 4);
    ctx.closePath();
    ctx.fill();
  }
  box(ctx, x, y + h * 0.66, w, 8, '#4a3220');
  for (let post = 0; post < 9; post += 1) {
    box(ctx, x + 18 + post * (w - 36) / 8, y + h * 0.66, 6, 26, '#3b2a1e');
  }
  lanternGlow(ctx, x + w * 0.3, y + h * 0.6, 11, '#ffd166');
  lanternGlow(ctx, x + w * 0.94, y + h * 0.58, 11, '#ffb36b');
}

function paintMarketBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(2207);
  disc(ctx, x + w * 0.84, y + h * 0.18, 26, '#ffd29d');
  house(ctx, x + w * 0.02, y + h * 0.62, 96, 128, '#6e4453', '#3d2140', '#ffd166');
  house(ctx, x + w * 0.8, y + h * 0.62, 92, 118, '#5e3a6e', '#33204d', '#ffe8a3');
  house(ctx, x + w * 0.44, y + h * 0.6, 80, 104, '#7a5540', '#453022', '#ffd166');
  box(ctx, x, y + h * 0.62, w, h * 0.38, '#5b3a2e');
  for (let i = 0; i < 40; i += 1) {
    box(ctx, x + rand() * w, y + h * (0.66 + rand() * 0.3), 22, 3, 'rgba(0,0,0,0.18)');
  }
  // Three market stalls with counters and produce.
  for (const [sx, awning] of [[0.08, '#118ab2'], [0.4, '#e9c46a'], [0.7, '#06d6a0']]) {
    const cx = x + w * sx;
    const top = y + h * 0.52;
    box(ctx, cx, top + 34, 118, 58, '#7c4a2d');
    box(ctx, cx - 6, top + 26, 130, 12, '#a9713f');
    for (let stripe = 0; stripe < 7; stripe += 1) {
      ctx.fillStyle = stripe % 2 === 0 ? awning : '#f4f1de';
      ctx.beginPath();
      ctx.moveTo(cx - 8 + stripe * 19, top + 26);
      ctx.lineTo(cx + 2 + stripe * 19, top - 6);
      ctx.lineTo(cx + 21 + stripe * 19, top - 6);
      ctx.lineTo(cx + 11 + stripe * 19, top + 26);
      ctx.closePath();
      ctx.fill();
    }
    for (let fruit = 0; fruit < 8; fruit += 1) {
      disc(ctx, cx + 14 + fruit * 14, top + 20, 7,
        ['#e63946', '#f08a4b', '#ffd166', '#06d6a0'][fruit % 4]);
    }
  }
  // String of bunting across the square.
  ctx.strokeStyle = 'rgba(36,26,51,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h * 0.2);
  ctx.quadraticCurveTo(x + w / 2, y + h * 0.34, x + w - 8, y + h * 0.18);
  ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const t = i / 10;
    const bx = x + 14 + t * (w - 28);
    const by = y + h * (0.205 + Math.sin(t * Math.PI) * 0.055);
    ctx.fillStyle = ['#e63946', '#ffd166', '#06d6a0', '#118ab2'][i % 4];
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.lineTo(bx + 8, by);
    ctx.lineTo(bx, by + 16);
    ctx.closePath();
    ctx.fill();
  }
}

function paintTrainBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(3313);
  for (let i = 0; i < 70; i += 1) {
    disc(ctx, x + rand() * w, y + rand() * h * 0.5, 1.5, 'rgba(255,243,176,0.85)');
  }
  ctx.fillStyle = '#232c52';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.56);
  ctx.lineTo(x + w * 0.2, y + h * 0.3);
  ctx.lineTo(x + w * 0.42, y + h * 0.52);
  ctx.lineTo(x + w * 0.66, y + h * 0.26);
  ctx.lineTo(x + w * 0.88, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.44);
  ctx.lineTo(x + w, y + h * 0.62);
  ctx.lineTo(x, y + h * 0.62);
  ctx.closePath();
  ctx.fill();
  pineTree(ctx, x + w * 0.06, y + h * 0.64, 92, '#1e4034');
  pineTree(ctx, x + w * 0.95, y + h * 0.64, 104, '#1e4034');
  pineTree(ctx, x + w * 0.56, y + h * 0.62, 66, '#26503f');
  box(ctx, x, y + h * 0.62, w, h * 0.38, '#1d2733');
  // The train: locomotive plus two carriages, windows lit.
  const trainY = y + h * 0.44;
  box(ctx, x + w * 0.04, trainY, 128, 64, '#37415c');
  roof(ctx, x + w * 0.04, trainY, 128, 16, '#232c52');
  box(ctx, x + w * 0.04 + 92, trainY - 34, 20, 36, '#232c52');
  disc(ctx, x + w * 0.04 + 102, trainY - 46, 12, 'rgba(230,230,240,0.75)');
  disc(ctx, x + w * 0.04 + 116, trainY - 60, 16, 'rgba(230,230,240,0.55)');
  litWindow(ctx, x + w * 0.04 + 18, trainY + 14, 26, 30, '#ffd166');
  litWindow(ctx, x + w * 0.04 + 56, trainY + 14, 26, 30, '#ffe8a3');
  for (const carriage of [0.32, 0.6]) {
    const cx = x + w * carriage;
    box(ctx, cx, trainY + 4, 142, 60, '#5e3a6e');
    roof(ctx, cx, trainY + 4, 142, 14, '#3d2140');
    for (let win = 0; win < 3; win += 1) {
      litWindow(ctx, cx + 14 + win * 44, trainY + 18, 28, 30, '#ffd166');
    }
    disc(ctx, cx + 28, trainY + 74, 15, '#141a26');
    disc(ctx, cx + 114, trainY + 74, 15, '#141a26');
  }
  disc(ctx, x + w * 0.04 + 30, trainY + 74, 16, '#141a26');
  disc(ctx, x + w * 0.04 + 98, trainY + 74, 16, '#141a26');
  // Rails and sleepers.
  box(ctx, x, y + h * 0.8, w, 5, '#8d99ae');
  box(ctx, x, y + h * 0.845, w, 5, '#6b7686');
  for (let tie = 0; tie < 16; tie += 1) {
    box(ctx, x + 8 + tie * (w - 16) / 15, y + h * 0.79, 9, 26, '#3b2a1e');
  }
  lanternGlow(ctx, x + w * 0.97, y + h * 0.7, 11, '#ffd166');
}

function paintGardenBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(4421);
  house(ctx, x + w * 0.36, y + h * 0.58, 150, 128, '#5a4a6e', '#33264d', '#ffd166');
  pineTree(ctx, x + w * 0.08, y + h * 0.62, 130, '#26503f');
  pineTree(ctx, x + w * 0.93, y + h * 0.62, 118, '#1e4034');
  box(ctx, x, y + h * 0.58, w, h * 0.42, '#2e4a34');
  // Picket fence.
  for (let picket = 0; picket < 22; picket += 1) {
    const px = x + 8 + picket * (w - 16) / 21;
    box(ctx, px, y + h * 0.56, 7, 44, '#cbb79a');
    ctx.fillStyle = '#cbb79a';
    ctx.beginPath();
    ctx.moveTo(px, y + h * 0.56);
    ctx.lineTo(px + 3.5, y + h * 0.56 - 9);
    ctx.lineTo(px + 7, y + h * 0.56);
    ctx.closePath();
    ctx.fill();
  }
  box(ctx, x, y + h * 0.6, w, 6, '#b39b78');
  // Flower beds and a stone path.
  for (let i = 0; i < 26; i += 1) {
    const fx = x + rand() * w;
    const fy = y + h * (0.72 + rand() * 0.24);
    flower(ctx, fx, fy, ['#ef476f', '#ffd166', '#f08a4b', '#e8e8f0'][i % 4]);
  }
  for (let step = 0; step < 5; step += 1) {
    ctx.fillStyle = '#8d99ae';
    ctx.beginPath();
    ctx.ellipse(x + w * (0.44 + step * 0.035), y + h * (0.7 + step * 0.065),
      26 - step * 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain: identical seeded streaks on both panels.
  ctx.strokeStyle = 'rgba(200,220,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let drop = 0; drop < 90; drop += 1) {
    const dx = x + rand() * w;
    const dy = y + rand() * h;
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 5, dy + 15);
  }
  ctx.stroke();
}

function camelSilhouette(ctx, cx, cy, scale, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 44 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - 12 * scale, cy - 20 * scale, 17 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 16 * scale, cy - 19 * scale, 15 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(cx + 42 * scale, cy - 16 * scale);
  ctx.rotate(-0.7);
  ctx.fillRect(-6 * scale, -34 * scale, 12 * scale, 40 * scale);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx + 62 * scale, cy - 46 * scale, 13 * scale, 8 * scale, 0.3, 0, Math.PI * 2);
  ctx.fill();
  for (const legX of [-30, -16, 22, 36]) {
    box(ctx, cx + legX * scale - 3, cy + 12 * scale, 7 * scale, 42 * scale, colour);
  }
}

function paintDesertBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(5531);
  for (let i = 0; i < 30; i += 1) {
    disc(ctx, x + rand() * w, y + rand() * h * 0.3, 1.4, 'rgba(255,243,176,0.7)');
  }
  // Layered dunes.
  const dune = (base, amp, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, y + h * base);
    ctx.quadraticCurveTo(x + w * 0.3, y + h * (base - amp), x + w * 0.58, y + h * base);
    ctx.quadraticCurveTo(x + w * 0.82, y + h * (base + amp * 0.6), x + w, y + h * (base - amp * 0.4));
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  };
  dune(0.58, 0.12, '#c98a4b');
  dune(0.72, 0.1, '#d9a05b');
  dune(0.88, 0.08, '#e8b878');
  // Palm cluster and tents.
  for (const px of [0.08, 0.92]) {
    const cx = x + w * px;
    const baseY = y + h * 0.72;
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 8, baseY - 60, cx + 20, baseY - 104);
    ctx.stroke();
    ctx.strokeStyle = '#2e6b4f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let frond = 0; frond < 6; frond += 1) {
      const angle = Math.PI * (0.08 + frond * 0.17);
      ctx.beginPath();
      ctx.moveTo(cx + 20, baseY - 104);
      ctx.quadraticCurveTo(
        cx + 20 + Math.cos(angle) * 40, baseY - 104 - Math.sin(angle) * 34,
        cx + 20 + Math.cos(angle) * 62, baseY - 92 - Math.sin(angle) * 18);
      ctx.stroke();
    }
  }
  for (const tx of [0.56, 0.72]) {
    const cx = x + w * tx;
    const baseY = y + h * 0.78;
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath();
    ctx.moveTo(cx - 52, baseY);
    ctx.lineTo(cx, baseY - 58);
    ctx.lineTo(cx + 52, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b2a1e';
    ctx.beginPath();
    ctx.moveTo(cx - 14, baseY);
    ctx.lineTo(cx, baseY - 34);
    ctx.lineTo(cx + 14, baseY);
    ctx.closePath();
    ctx.fill();
  }
  camelSilhouette(ctx, x + w * 0.3, y + h * 0.66, 1, '#7c4a2d');
  camelSilhouette(ctx, x + w * 0.16, y + h * 0.78, 0.72, '#8a5a3a');
  lanternGlow(ctx, x + w * 0.64, y + h * 0.68, 10, '#ffd166');
}

function paintSnowBackdrop(ctx, x, y, w, h) {
  const rand = seededRandom(6643);
  disc(ctx, x + w * 0.88, y + h * 0.16, 22, '#f4ecd8');
  house(ctx, x + w * 0.04, y + h * 0.66, 104, 116, '#6e4453', '#eef2f5', '#ffd166');
  house(ctx, x + w * 0.4, y + h * 0.66, 118, 132, '#4d5a7a', '#eef2f5', '#ffe8a3');
  house(ctx, x + w * 0.76, y + h * 0.66, 96, 106, '#5e3a6e', '#eef2f5', '#ffd166');
  pineTree(ctx, x + w * 0.3, y + h * 0.68, 110, '#26503f');
  pineTree(ctx, x + w * 0.68, y + h * 0.68, 96, '#1e4034');
  box(ctx, x, y + h * 0.66, w, h * 0.34, '#eef2f5');
  ctx.fillStyle = 'rgba(160,190,230,0.35)';
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + rand() * w, y + h * (0.72 + rand() * 0.24),
      34 + rand() * 40, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Falling snow, seeded so both panels match flake for flake.
  for (let flake = 0; flake < 110; flake += 1) {
    disc(ctx, x + rand() * w, y + rand() * h, 1.8, 'rgba(255,255,255,0.9)');
  }
  lanternGlow(ctx, x + w * 0.55, y + h * 0.74, 11, '#ffd166');
}

const BACKDROPS = {
  harbor: paintHarborBackdrop,
  market: paintMarketBackdrop,
  train: paintTrainBackdrop,
  garden: paintGardenBackdrop,
  desert: paintDesertBackdrop,
  snow: paintSnowBackdrop,
};

// Paint one panel. variant is 'left' (original) or 'right' (changed).
export function paintScenePanel(ctx, scene, variant, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  skyGradient(ctx, scene, x, y, w, h);
  BACKDROPS[scene.id](ctx, x, y, w, h);
  for (const difference of scene.diffs) {
    let cx = x + difference.x * w;
    const cy = y + difference.y * h;
    if (variant === 'right') {
      if (difference.mode === 'missing') continue;
      if (difference.mode === 'shift') cx += 44;
      drawDifferenceObject(ctx, difference, cx, cy,
        difference.mode === 'colour' ? difference.b : difference.a);
    } else {
      if (difference.mode === 'extra') continue;
      drawDifferenceObject(ctx, difference, cx, cy, difference.a);
    }
  }
  ctx.restore();
}
