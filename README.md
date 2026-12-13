# Sixty-Second Kingfish — cut +$212 now, or hold 9s for $277?

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/fouroneadoa/sixty-second-kingfish/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/fouroneadoa/sixty-second-kingfish/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A midday tropical harbour, turquoise water over sand, and one law:

**A kingfish holds its full price for exactly 60 seconds after the bite.
A gold hook is lodged in its jaw and only works free at second 60.
Every second you hold, the fish loses $7 and the line load climbs.**

- **CUT (X)** — bank the fish at this second's price, lose the hook forever.
- **HOLD (SPACE)** — reel and yield through the leaps to second 60, take
  fish + gold hook, and risk the line snapping at 108% load.

On the cover: cut **+$212** now, or hold 9 more seconds —
$212 − $63 decay + $128 gold hook = **$277**, and the creel goes
$418 + $277 = **$695**. The cut price falls every second; the hold
payoff holds steady. That is the whole game, and it is priced on screen.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` statically).

- **SPACE** cast / strike / reel · **X** cut the line · **A** yield line
- **1–5** buy from the Net Mender's shop between casts · **R** restart
- Mouse: click the CUT / HOLD buttons, or the water to cast and strike.

Eight species, four spots, four baits, four buyers who shout prices,
a creel and day log that count every catch, and a shop whose gear
changes the 60 seconds themselves.

## Layout

- `game/src/config.js` — the law, species, spots, baits, buyers, shop, day log
- `game/src/world.js` — cast/strike/hold/cut/snap state machine, pricing
- `game/src/render.js` — the harbour, the leaping king, hand and bent rod
- `game/src/input.js` — keyboard + mouse
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=0..3`)
- `main.ts` — hands `game/` + `screenshots/` to the grader with the dossier

MIT licensed. Built for the make.fun best-fishing-game bounty.
