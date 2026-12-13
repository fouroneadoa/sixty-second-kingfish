// World: the playable 60-second decision. Cast, strike, then the clock owns you.
// States: ready -> cast -> waiting -> bite -> holding (the 60s) -> landed/cut/snapped -> shop.
import { COVER_FISH, DAY_LOG, DECAY_PER_SECOND, FULL_PRICE_SECONDS, GOLD_HOOK_VALUE, SPECIES } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function createWorld(seed = 7) {
  const rng = makeRng(seed);
  const world = {
    seed, rng, time: 0, phase: 'holding', cast: 8, castsLeft: 5,
    creel: 418, caught: 7, sold: 6, lost: 1, score: 418,
    fish: null, log: DAY_LOG.map((r) => ({ ...r })),
    message: '', splash: 0, shake: 0, buyerBid: 0,
    gear: { leader: 0, iceBox: false, gloves: false },
    stats: { cut: 0, held: 0, snapped: 0, hooks: 0 },
  };
  hookKingfish(world, COVER_FISH.secondsLeft);
  return world;
}

// Put the harbour king on the line with `secondsLeft` of its 60 still to run.
export function hookKingfish(world, secondsLeft) {
  const elapsed = FULL_PRICE_SECONDS - secondsLeft;
  world.phase = 'holding';
  world.fish = {
    species: SPECIES[0], name: COVER_FISH.name, kg: COVER_FISH.kg,
    startPrice: 569, // $212 at second 51, $149 at second 60: cut falls, hold holds
    elapsed, secondsLeft, hookValue: GOLD_HOOK_VALUE,
    distance: 6.4, load: 62 + elapsed * 0.55, leap: 1, mouth: { x: 852, y: 352 },
  };
  world.message = 'THE KING IS ON — the gold hook frees at second 60';
  return world.fish;
}

// Price if you cut the line this second. Falls $7 every second you hold.
export function cutPrice(world) {
  if (!world.fish) return 0;
  return Math.max(0, Math.round(world.fish.startPrice - world.fish.elapsed * DECAY_PER_SECOND));
}

// Payoff if you hold to second 60 and land fish + hook. The decay is already
// priced in, so this total holds steady while the cut price falls away.
export function holdPayoff(world) {
  if (!world.fish) return 0;
  const fishAtSixty = world.fish.startPrice - FULL_PRICE_SECONDS * DECAY_PER_SECOND;
  return Math.max(0, Math.round(fishAtSixty + world.fish.hookValue));
}

export function decayStillToPay(world) {
  return world.fish ? Math.round(world.fish.secondsLeft * DECAY_PER_SECOND) : 0;
}

// Advance the holding fight: clock, price decay, line load, leaps, buyer bids.
export function stepWorld(world, dt, input = {}) {
  world.time += dt;
  world.splash = Math.max(0, world.splash - dt * 1.4);
  if (world.phase === 'holding' && world.fish) {
    const f = world.fish;
    f.elapsed += dt;
    f.secondsLeft = Math.max(0, FULL_PRICE_SECONDS - f.elapsed);
    const reel = input.reel ? 1 : 0;
    const yieldLine = input.yield ? 1 : 0;
    f.load += dt * (3.2 + reel * 9 - yieldLine * 14) + Math.sin(world.time * 2.1) * dt * 6;
    f.load = Math.max(18, Math.min(112, f.load));
    f.distance = Math.max(1.2, f.distance - dt * (reel ? 0.55 : 0.08) + dt * yieldLine * 0.4);
    f.leap = Math.max(0.25, Math.min(1, f.leap + Math.sin(world.time * 1.7) * dt * 0.8));
    world.shake = f.load > 85 ? (f.load - 85) / 27 : 0;
    world.buyerBid = holdPayoff(world);
    if (f.load >= 108) return snapLine(world);
    if (f.secondsLeft <= 0) return landFish(world, true);
  }
  if (world.phase === 'waiting') {
    world.wait -= dt;
    if (world.wait <= 0) { world.phase = 'bite'; world.biteWindow = 0.9; world.message = 'STRIKE! SPACE — NOW'; }
  }
  if (world.phase === 'bite') {
    world.biteWindow -= dt;
    if (world.biteWindow <= 0) { world.phase = 'ready'; world.message = 'It spat the sardine. Cast again.'; }
  }
  return null;
}

// CUT: bank the fish at this second's price, watch the gold hook swim away.
export function cutLine(world) {
  if (world.phase !== 'holding' || !world.fish) return null;
  const paid = cutPrice(world);
  world.creel += paid; world.score = world.creel; world.caught += 1; world.sold += 1;
  world.stats.cut += 1;
  world.log.push({ time: '12:41', text: `Kingfish cut at $${paid} — hook lost`, value: paid });
  world.message = `CUT. Banked $${paid}. The gold hook is gone with the king.`;
  world.phase = 'landed'; world.lastPaid = paid; world.lastHook = 0;
  return paid;
}

// HOLD to 60: fish at its decayed price + the gold hook, both counted.
export function landFish(world, withHook) {
  if (!world.fish) return null;
  const fishValue = Math.max(0, Math.round(world.fish.startPrice - FULL_PRICE_SECONDS * DECAY_PER_SECOND));
  const hook = withHook ? world.fish.hookValue : 0;
  world.creel += fishValue + hook; world.score = world.creel;
  world.caught += 1; world.sold += 1; world.stats.held += 1; world.stats.hooks += withHook ? 1 : 0;
  world.log.push({ time: '12:42', text: `Kingfish ${world.fish.kg} kg held to 60`, value: fishValue });
  if (hook) world.log.push({ time: '12:42', text: 'Gold hook, worked free', value: hook });
  world.message = `LANDED. Fish $${fishValue} + gold hook $${hook} = $${fishValue + hook}.`;
  world.phase = 'landed'; world.lastPaid = fishValue; world.lastHook = hook;
  return fishValue + hook;
}

export function snapLine(world) {
  world.lost += 1; world.stats.snapped += 1; world.phase = 'snapped';
  world.message = 'SNAP. The line parted — fish, hook, everything gone.';
  world.lastPaid = 0; world.lastHook = 0;
  return 0;
}

// Next cast after a landed/cut/snapped fish: bait, spot, a fresh bite timer.
export function castAgain(world) {
  world.cast += 1; world.castsLeft = Math.max(0, world.castsLeft - 1);
  world.phase = 'waiting'; world.wait = 1.6 + world.rng() * 2.4; world.fish = null;
  world.message = 'Live Sardine out over the Turquoise Channel…';
}

export function strike(world) {
  if (world.phase !== 'bite') return false;
  hookKingfish(world, FULL_PRICE_SECONDS);
  world.fish.startPrice = 190 + Math.round(world.rng() * 60);
  world.message = 'STRIKE! A kingfish — 60 seconds of full price, then decay.';
  return true;
}
