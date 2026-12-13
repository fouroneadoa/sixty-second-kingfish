// Screenshot scenes (?shot=0|1|2|3): the same harbour, the same king,
// four beats of one decision. Deterministic: fixed seed, fixed clock.
//  0 cover: 9s left, CUT $212 vs HOLD $277, fish mid-leap
//  1 climax: 4s left, line at 91%, Marta shouting the hold price
//  2 brink: 2s left, hands shaking, fish at the boat, net ready
//  3 trophy: held to 60, $695 counted, shop open
import { createWorld, hookKingfish, landFish } from './world.js';

export function stageShot(scene) {
  const world = createWorld(7);
  world.time = 12.4;
  if (scene === 0) { hookKingfish(world, 9); world.fish.load = 74; world.shake = 0.25; }
  if (scene === 1) { hookKingfish(world, 4); world.fish.load = 91; world.fish.distance = 3.1; world.shake = 0.7; }
  if (scene === 2) { hookKingfish(world, 2); world.fish.load = 97; world.fish.distance = 1.8; world.shake = 1; }
  if (scene === 3) {
    hookKingfish(world, 0); world.fish.load = 30; world.shake = 0;
    landFish(world, true); // creel 418 + 149 + 128 = 695, caught 8
    world.phase = 'landed';
  }
  return world;
}
