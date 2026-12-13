// Main loop: fixed-step simulation, canvas scaled to the window,
// ?shot=N freezes a deterministic screenshot scene of the real game.
import { SHOP, VIEW } from './config.js';
import { castAgain, createWorld, cutLine, stepWorld, strike } from './world.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let world = shot !== null ? stageShot(Number(shot) || 0) : createWorld(7);
let scene = shot !== null ? Number(shot) || 0 : 0;

const input = createInput(canvas, {
  primary() {
    if (shot !== null) return;
    if (world.phase === 'bite') strike(world);
    else if (world.phase === 'ready' || world.phase === 'landed' || world.phase === 'snapped') castAgain(world);
  },
  cut() { if (shot === null) cutLine(world); },
  restart() { if (shot === null) { world = createWorld(7); scene = 0; } },
  shop(i) {
    const item = SHOP[i];
    if (shot !== null || !item || world.creel < item.cost) return;
    world.creel -= item.cost; world.score = world.creel;
    world.message = `Bought ${item.name} — ${item.effect}`;
  },
});

function frame(now) {
  if (shot === null) {
    stepWorld(world, 1 / 60, { reel: input.reel, yield: input.yield });
    scene = world.phase === 'landed' && world.lastHook ? 3 : world.fish && world.fish.secondsLeft <= 2.5 ? 2
      : world.fish && world.fish.load > 88 ? 1 : 0;
    const status = document.getElementById('status');
    if (status) status.textContent = world.message;
  }
  drawGame(ctx, world, scene);
  if (shot === null) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
