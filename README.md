# SENJA HARBOR — two harbors, one dusk: find 7 differences in each of 6 painted scenes, 42 differences, 3 hints, a fading-lantern timer, streak scoring and a scene-complete bonus

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/arf93/senja-harbor-20261215/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/arf93/senja-harbor-20261215/reward.svg)

Entry for the make.fun bounty [best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## The game

Two near-identical paintings of a dusk harbor town sit side by side.
Somewhere between them, seven small things changed: a lantern vanished,
a sail turned red, a window went dark. Click either painting where they
differ and a green ring marks the spot on both panels at once, while the
big counter underneath counts down the differences still hiding.

Six hand-painted-by-code scenes await — Lantern Harbor, Morning Market,
Night Train, Rainy Garden, Desert Caravan and Snow Village — each with
its own seven differences, 42 in total. You carry only 3 hints for the
whole voyage, and the lantern timer fades over five minutes. Finds in a
row build a streak bonus; a wrong click costs points, breaks the streak
and shakes the paintings. Finishing a scene pays a scene-complete bonus.

Every scene is painted procedurally on canvas from layered shapes —
gradient dusk skies, silhouetted rooftops, lit windows, moored boats,
market stalls, a night train, rain, dunes, falling snow. The seven
differences per scene are data (position, radius, kind of change), and
the right panel applies exactly those changes, so what you see is
precisely what the hit-test accepts. Seeded stars, rain and snow keep
the two panels identical except for the intended differences.

## Controls

- Mouse / touch: click either painting to mark a difference
- Space: start, next scene, sail again
- H: spend a hint (the lantern glows near a hidden difference)
- P or Esc: pause
- R: restart the voyage

## Run it

```sh
node serve.ts        # then open http://127.0.0.1:8123/
```

Build the make.fun output (game, screenshots, dossier):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/senja-harbor-out node main.ts
```

Deterministic screenshot states are built in: `?shot=title`,
`?shot=harbor`, `?shot=market`, `?shot=train`, `?shot=complete` and
`?shot=end` render real game states with a frozen clock.

## Layout

- `game/index.html` — the page, a single 1280×480 canvas
- `game/src/scenes.js` — the six scenes and their 42 differences as data
- `game/src/paint.js` — procedural painting of every scene
- `game/src/game.js` — state, scoring, streaks, hints, timer rules
- `game/src/render.js` — panels, found-markers, HUD, title and end screens
- `game/src/input.js` — mouse and keyboard controls
- `game/src/main.js` — boot, animation loop, screenshot states
- `main.ts` — deterministic build into the output directory plus dossier
- `serve.ts` — dependency-free local static server
- `vendor/makefun-game.ts` — the make.fun kit, vendored unchanged
- `screenshots/` — real 1280×480 renders of the game

No network, no external libraries, no assets: everything is drawn in code.

## License

MIT — see [LICENSE](LICENSE).
