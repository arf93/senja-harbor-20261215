// SENJA HARBOR scene catalogue.
// Every scene is painted twice from the same procedural drawing code.
// The right panel applies exactly the seven changes listed here, so the
// hit-test in game.js and the painted difference can never drift apart.
//
// A difference is data, not a drawing accident:
//   x, y   centre of the change, normalised to the panel (0..1)
//   r      click radius in panel pixels
//   kind   which little object is drawn at that spot
//   mode   'missing'  object exists on the left, gone on the right
//          'extra'    object exists only on the right
//          'colour'   object changes colour on the right
//          'shift'    object slides sideways on the right
//   a, b   colour on the left panel, colour on the right panel

function diff(x, y, r, kind, mode, a, b) {
  return { x, y, r, kind, mode, a, b: b || a };
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    sky: ['#2b1b4d', '#7a2e5e', '#e86a4e', '#ffb36b'],
    ground: '#173a4d',
    diffs: [
      diff(0.14, 0.30, 30, 'lantern', 'missing', '#ffd166'),
      diff(0.34, 0.62, 34, 'sail', 'colour', '#f4f1de', '#e63946'),
      diff(0.52, 0.24, 26, 'window', 'colour', '#ffe8a3', '#33415c'),
      diff(0.68, 0.44, 28, 'flag', 'missing', '#06d6a0'),
      diff(0.82, 0.70, 30, 'crate', 'extra', '#c98a4b'),
      diff(0.90, 0.18, 26, 'star', 'missing', '#fff3b0'),
      diff(0.24, 0.82, 30, 'buoy', 'shift', '#ef476f'),
    ],
  },
  {
    id: 'market',
    name: 'Morning Market',
    sky: ['#3a2a6b', '#9b4d7a', '#f08a4b', '#ffd29d'],
    ground: '#5b3a2e',
    diffs: [
      diff(0.185, 0.575, 34, 'awning', 'colour', '#e63946', '#8338ec'),
      diff(0.30, 0.66, 28, 'basket', 'missing', '#e9c46a'),
      diff(0.46, 0.22, 26, 'lantern', 'extra', '#ffd166'),
      diff(0.60, 0.40, 30, 'sign', 'colour', '#f4f1de', '#06d6a0'),
      diff(0.74, 0.78, 30, 'crate', 'shift', '#c98a4b'),
      diff(0.90, 0.46, 28, 'flag', 'missing', '#ffd166'),
      diff(0.40, 0.86, 28, 'flowerpot', 'colour', '#ef476f', '#8338ec'),
    ],
  },
  {
    id: 'train',
    name: 'Night Train',
    sky: ['#0d1b3e', '#26356b', '#5e4b8b', '#c86b98'],
    ground: '#1d2733',
    diffs: [
      diff(0.16, 0.20, 26, 'moon', 'colour', '#ffe8a3', '#e8e8f0'),
      diff(0.37, 0.54, 28, 'window', 'colour', '#ffd166', '#1d2733'),
      diff(0.525, 0.54, 28, 'window', 'colour', '#ffe8a3', '#33415c'),
      diff(0.66, 0.38, 30, 'lantern', 'extra', '#ffd166'),
      diff(0.80, 0.72, 30, 'wheel', 'colour', '#8d99ae', '#e63946'),
      diff(0.90, 0.24, 24, 'star', 'missing', '#fff3b0'),
      diff(0.24, 0.84, 28, 'sign', 'shift', '#f4f1de'),
    ],
  },
  {
    id: 'garden',
    name: 'Rainy Garden',
    sky: ['#27304d', '#4a5a7a', '#7a8ba8', '#c9b8a3'],
    ground: '#2e4a34',
    diffs: [
      diff(0.14, 0.62, 28, 'flower', 'colour', '#ef476f', '#ffd166'),
      diff(0.30, 0.30, 30, 'umbrella', 'missing', '#e63946'),
      diff(0.46, 0.76, 28, 'flower', 'extra', '#8338ec'),
      diff(0.60, 0.44, 26, 'lantern', 'colour', '#ffd166', '#06d6a0'),
      diff(0.74, 0.66, 30, 'flowerpot', 'shift', '#c98a4b'),
      diff(0.86, 0.26, 26, 'bird', 'missing', '#f4f1de'),
      diff(0.38, 0.88, 26, 'stone', 'extra', '#8d99ae'),
    ],
  },
  {
    id: 'desert',
    name: 'Desert Caravan',
    sky: ['#4d1b3e', '#a03d5e', '#e86a4e', '#ffcf87'],
    ground: '#d9a05b',
    diffs: [
      diff(0.16, 0.24, 30, 'sun', 'colour', '#ffd166', '#ff8c42'),
      diff(0.34, 0.64, 32, 'blanket', 'colour', '#e63946', '#118ab2'),
      diff(0.50, 0.40, 28, 'lantern', 'missing', '#ffd166'),
      diff(0.64, 0.74, 30, 'crate', 'extra', '#c98a4b'),
      diff(0.78, 0.52, 30, 'flag', 'shift', '#06d6a0'),
      diff(0.88, 0.20, 24, 'star', 'extra', '#fff3b0'),
      diff(0.26, 0.86, 28, 'stone', 'missing', '#a97c50'),
    ],
  },
  {
    id: 'snow',
    name: 'Snow Village',
    sky: ['#1b2a4d', '#3e5a8b', '#7a9cc6', '#e8d8c8'],
    ground: '#eef2f5',
    diffs: [
      diff(0.14, 0.48, 28, 'window', 'colour', '#ffd166', '#33415c'),
      diff(0.30, 0.72, 32, 'snowman', 'missing', '#ffffff'),
      diff(0.46, 0.28, 28, 'lantern', 'extra', '#ffd166'),
      diff(0.60, 0.58, 28, 'flag', 'colour', '#e63946', '#06d6a0'),
      diff(0.74, 0.80, 30, 'crate', 'shift', '#c98a4b'),
      diff(0.86, 0.36, 28, 'pine', 'missing', '#2e6b4f'),
      diff(0.38, 0.88, 26, 'stone', 'colour', '#8d99ae', '#ef476f'),
    ],
  },
];

export const DIFFERENCES_PER_SCENE = 7;
export const TOTAL_DIFFERENCES = SCENES.length * DIFFERENCES_PER_SCENE;
