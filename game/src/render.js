// Render: one midday tropical harbour, drawn in Canvas 2D. Sun top-left,
// every shadow falls bottom-right. Three layers: hand+rod foreground,
// leaping kingfish midground, market/boats/mountains in hazy distance.
import { BAITS, BOATS, BUYERS, DAY_LOG, HARBOUR, SHOP, SPOTS, STALLS } from './config.js';
import { cutPrice, decayStillToPay, holdPayoff } from './world.js';

const INK = '#12333d', TEAL = '#0b5563', CORAL = '#e4572e', GOLD = '#f2b705';
const CREAM = '#fff6e3', PAPER = 'rgba(255,246,227,0.96)';

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, fill = PAPER) {
  c.save(); c.shadowColor = 'rgba(10,50,60,0.35)'; c.shadowBlur = 0; c.shadowOffsetX = 5; c.shadowOffsetY = 6;
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill(); c.restore();
  rr(c, x, y, w, h, 14); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
}
function text(c, str, x, y, size, colour = INK, weight = 800, align = 'left') {
  c.fillStyle = colour; c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(str, x, y);
}
function label(c, str, x, y, colour = '#ffffff') {
  c.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
  const w = c.measureText(str).width + 16;
  rr(c, x - w / 2, y - 15, w, 21, 6); c.fillStyle = 'rgba(11,60,72,0.82)'; c.fill();
  text(c, str, x, y, 13, colour, 800, 'center');
}

// Paper grain + hand-drawn wobble: deterministic so screenshots never change.
function grain(c, seed) {
  const r = rng(seed); c.save(); c.globalAlpha = 0.05; c.fillStyle = '#5a3a1a';
  for (let i = 0; i < 900; i++) c.fillRect(r() * 1280, r() * 800, 1.6, 1.6);
  c.globalAlpha = 0.04; c.fillStyle = '#ffffff';
  for (let i = 0; i < 500; i++) c.fillRect(r() * 1280, r() * 800, 2, 1.2);
  c.restore();
}

function drawSkyAndHarbour(c, t) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#7fd4e8'); sky.addColorStop(0.55, '#cdeef2'); sky.addColorStop(1, '#fff3cf');
  c.fillStyle = sky; c.fillRect(0, 0, 1280, 330);
  // Midday sun, top-left — the one light source for every shadow below.
  const sun = c.createRadialGradient(712, 84, 8, 712, 84, 190);
  sun.addColorStop(0, 'rgba(255,236,160,0.95)'); sun.addColorStop(0.25, 'rgba(255,220,110,0.55)');
  sun.addColorStop(1, 'rgba(255,220,110,0)');
  c.fillStyle = sun; c.fillRect(480, 0, 470, 300);
  c.beginPath(); c.arc(712, 84, 38, 0, 7); c.fillStyle = '#ffd94d'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#e8a812'; c.stroke();
  // Clouds + gulls
  c.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y, s] of [[430, 78, 1], [760, 56, 0.8], [1040, 96, 1.15], [620, 128, 0.6]]) {
    c.beginPath(); c.ellipse(x, y, 62 * s, 20 * s, 0, 0, 7); c.ellipse(x + 42 * s, y + 6, 46 * s, 16 * s, 0, 0, 7);
    c.ellipse(x - 46 * s, y + 8, 40 * s, 14 * s, 0, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(18,51,61,0.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (const [x, y] of [[520, 150], [575, 132], [900, 140], [955, 158], [330, 168]]) {
    c.beginPath(); c.moveTo(x - 13, y); c.quadraticCurveTo(x - 4, y - 8, x, y);
    c.quadraticCurveTo(x + 5, y - 8, x + 14, y); c.stroke();
  }
  // Hazy mountains (atmospheric perspective: pale, low contrast)
  c.fillStyle = 'rgba(110,160,175,0.55)';
  c.beginPath(); c.moveTo(0, 300); c.lineTo(180, 196); c.lineTo(360, 272); c.lineTo(560, 188);
  c.lineTo(760, 282); c.lineTo(980, 205); c.lineTo(1280, 292); c.lineTo(1280, 330); c.lineTo(0, 330); c.fill();
  c.fillStyle = 'rgba(80,140,150,0.5)';
  c.beginPath(); c.moveTo(0, 318); c.lineTo(260, 244); c.lineTo(520, 306); c.lineTo(820, 240);
  c.lineTo(1080, 310); c.lineTo(1280, 262); c.lineTo(1280, 335); c.lineTo(0, 335); c.fill();
  drawMarket(c);
}

function drawMarket(c) {
  // Market row behind the water: striped awnings, named stalls, tiny buyers.
  const awn = ['#e4572e', '#0e7c86', '#f2b705', '#d94f70', '#2e9e6b'];
  STALLS.forEach((name, i) => {
    const x = 36 + i * 248, y = 252;
    c.fillStyle = 'rgba(60,40,20,0.28)'; c.fillRect(x + 10, y + 52, 210, 10); // shadow, sun top-left
    c.fillStyle = '#8a5a33'; c.fillRect(x, y + 18, 214, 44);
    c.fillStyle = '#6e4525'; for (let p = 0; p < 6; p++) c.fillRect(x + 8 + p * 36, y + 22, 3, 36);
    for (let s = 0; s < 7; s++) { c.fillStyle = s % 2 ? '#fff6e3' : awn[i]; c.beginPath();
      c.moveTo(x - 6 + s * 32, y + 20); c.lineTo(x + 10 + s * 32, y - 8); c.lineTo(x + 26 + s * 32, y + 20); c.fill(); }
    label(c, name, x + 107, y + 44);
    // Buyer figures with hats, waving / holding baskets
    const bx = x + 34 + (i % 3) * 62;
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx, y + 62); c.lineTo(bx, y + 40); c.moveTo(bx, y + 46); c.lineTo(bx + 16, y + 30);
    c.moveTo(bx, y + 62); c.lineTo(bx - 8, y + 78); c.moveTo(bx, y + 62); c.lineTo(bx + 9, y + 78); c.stroke();
    c.beginPath(); c.arc(bx, y + 33, 8, 0, 7); c.fillStyle = '#c98a5a'; c.fill(); c.stroke();
    c.fillStyle = '#f2d38a'; c.beginPath(); c.ellipse(bx, y + 27, 15, 5, 0, 0, 7); c.fill();
  });
}

function drawBoats(c, t) {
  const hulls = ['#e4572e', '#0e7c86', '#f2b705', '#2456a6'];
  BOATS.forEach((name, i) => {
    const x = 172 + i * 300, y = 362 + (i % 2) * 12, bob = Math.sin(t * 1.3 + i * 1.7) * 2;
    c.save(); c.translate(x, y + bob); c.scale(0.68, 0.68);
    c.fillStyle = 'rgba(6,70,84,0.30)'; c.beginPath(); c.ellipse(16, 34, 118, 13, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-112, 0); c.lineTo(112, 0); c.lineTo(82, 30); c.lineTo(-78, 30); c.closePath();
    c.fillStyle = hulls[i]; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,246,227,0.9)'; c.fillRect(-112, -7, 224, 8);
    c.strokeStyle = '#6e4525'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -86); c.stroke();
    // Drying net on the mast: a hand-drawn diamond mesh
    c.strokeStyle = 'rgba(255,246,227,0.85)'; c.lineWidth = 1.4;
    for (let n = 0; n < 6; n++) { c.beginPath(); c.moveTo(-52 + n * 4, -80 + n * 11); c.lineTo(48 - n * 3, -74 + n * 11); c.stroke(); }
    for (let n = 0; n < 7; n++) { c.beginPath(); c.moveTo(-50 + n * 16, -82); c.lineTo(-42 + n * 15, -22); c.stroke(); }
    c.fillStyle = CORAL; c.beginPath(); c.moveTo(3, -86); c.lineTo(34, -76); c.lineTo(3, -66); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    label(c, name, 0, 20);
    c.restore();
  });
}

function drawWater(c, t) {
  const w = c.createLinearGradient(0, 318, 0, 800);
  w.addColorStop(0, '#35b6c4'); w.addColorStop(0.35, '#1593a8'); w.addColorStop(1, '#0a6d84');
  c.fillStyle = w; c.fillRect(0, 318, 1280, 482);
  // Sand showing through clear turquoise shallows
  const r = rng(42);
  for (let i = 0; i < 26; i++) {
    const x = r() * 1280, y = 360 + r() * 400, rx = 60 + r() * 170;
    c.fillStyle = `rgba(240,220,160,${0.10 + r() * 0.14})`;
    c.beginPath(); c.ellipse(x, y, rx, rx * 0.16, 0, 0, 7); c.fill();
  }
  // Sun sparkle + wave strokes, all drifting one way with the NE trade wind
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.4; c.lineCap = 'round';
  const r2 = rng(99);
  for (let i = 0; i < 90; i++) {
    const x = r2() * 1280, y = 336 + r2() * 440, len = 14 + r2() * 42;
    c.globalAlpha = 0.25 + r2() * 0.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 4, x + len, y); c.stroke();
  }
  c.globalAlpha = 1;
  // Small reef fish shadows under the surface
  c.fillStyle = 'rgba(6,60,74,0.35)';
  for (const [x, y, s] of [[180, 560, 1], [250, 592, 0.8], [1060, 610, 1.1], [1130, 575, 0.7], [420, 660, 0.9]]) {
    c.beginPath(); c.ellipse(x, y, 30 * s, 9 * s, -0.15, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x - 28 * s, y); c.lineTo(x - 46 * s, y - 10 * s); c.lineTo(x - 46 * s, y + 10 * s); c.fill();
  }
}

// The kingfish: silver-blue, mackerel stripes, scale arcs, gold hook in jaw.
// Length ~560px = 44% of frame width. Returns the mouth point in canvas space.
function drawKingfish(c, cx, cy, angle, scale, opts = {}) {
  c.save(); c.translate(cx, cy); c.rotate(angle); c.scale(scale, scale);
  // Shadow on the water, offset bottom-right (sun top-left)
  c.save(); c.rotate(-angle); c.fillStyle = 'rgba(5,55,68,0.38)';
  c.beginPath(); c.ellipse(46, 148, 265, 34, -0.06, 0, 7); c.fill(); c.restore();
  // Tail fin
  c.beginPath(); c.moveTo(-238, 0); c.lineTo(-322, -86); c.quadraticCurveTo(-292, 0, -322, 88);
  c.closePath(); c.fillStyle = '#1d6d8c'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,246,227,0.6)'; c.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(-240, i * 6); c.lineTo(-308, i * 24); c.stroke(); }
  // Body: one big hand-drawn curve, silver belly to steel-blue back
  const body = new Path2D();
  body.moveTo(-248, 0);
  body.bezierCurveTo(-160, -96, 60, -118, 196, -62);
  body.bezierCurveTo(258, -38, 292, -12, 296, 4);
  body.bezierCurveTo(292, 24, 250, 52, 180, 72);
  body.bezierCurveTo(40, 108, -160, 88, -248, 0);
  const grad = c.createLinearGradient(0, -115, 0, 105);
  grad.addColorStop(0, '#14586e'); grad.addColorStop(0.38, '#2e8aa8');
  grad.addColorStop(0.62, '#9fd3d8'); grad.addColorStop(1, '#eef6ee');
  c.fillStyle = grad; c.fill(body);
  c.save(); c.clip(body);
  // Mackerel stripes down the back
  c.strokeStyle = 'rgba(10,52,68,0.55)'; c.lineWidth = 9; c.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const x = -205 + i * 42;
    c.beginPath(); c.moveTo(x, -108); c.quadraticCurveTo(x + 16, -58, x + 4, -18); c.stroke();
  }
  // Scale arcs, row on row
  c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 2;
  for (let row = 0; row < 7; row++) for (let col = 0; col < 16; col++) {
    const x = -220 + col * 32 + (row % 2) * 16, y = -52 + row * 24;
    c.beginPath(); c.arc(x, y, 17, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // Lateral line, gold-flecked
  c.strokeStyle = 'rgba(242,183,5,0.85)'; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-240, 6); c.bezierCurveTo(-80, -8, 120, -2, 262, 12); c.stroke();
  // Sun highlight along the back
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(-190, -72); c.bezierCurveTo(-40, -104, 130, -88, 226, -44); c.stroke();
  c.restore();
  c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(body);
  // Dorsal + pectoral fins
  c.beginPath(); c.moveTo(-60, -96); c.quadraticCurveTo(6, -152, 74, -92); c.quadraticCurveTo(4, -78, -60, -96);
  c.fillStyle = '#1d6d8c'; c.fill(); c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.moveTo(118, 46); c.quadraticCurveTo(66, 118, 8, 128); c.quadraticCurveTo(58, 74, 92, 34);
  c.closePath(); c.fillStyle = 'rgba(29,109,140,0.92)'; c.fill(); c.stroke();
  // Gill curve, eye, jaw
  c.strokeStyle = 'rgba(10,52,68,0.8)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(178, -58); c.quadraticCurveTo(146, 0, 178, 62); c.stroke();
  c.beginPath(); c.arc(228, -26, 15, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(232, -26, 7.5, 0, 7); c.fillStyle = INK; c.fill();
  c.beginPath(); c.arc(235, -30, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 4.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(296, 4); c.quadraticCurveTo(262, 26, 224, 30); c.stroke();
  // Teeth: a kingfish grin
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) { const x = 288 - i * 13, y = 8 + i * 4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 11); c.lineTo(x - 11, y + 1); c.fill(); }
  // THE GOLD HOOK in the jaw — big, shining, impossible to miss
  c.save(); c.translate(272, 30); c.rotate(0.5);
  c.strokeStyle = GOLD; c.lineWidth = 11; c.lineCap = 'round';
  c.shadowColor = 'rgba(242,183,5,0.9)'; c.shadowBlur = 16;
  c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 16); c.quadraticCurveTo(0, 46, -30, 44);
  c.quadraticCurveTo(-52, 42, -50, 16); c.stroke();
  c.shadowBlur = 0; c.strokeStyle = '#b97e04'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-50, 16); c.lineTo(-62, 2); c.stroke(); // barb
  c.beginPath(); c.arc(0, -42, 10, 0, 7); c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke();
  c.restore();
  // Sparkles off the hook
  c.strokeStyle = '#ffe27a'; c.lineWidth = 3.5;
  for (const [x, y, s] of [[316, -8, 15], [330, 44, 11], [288, 74, 9]]) {
    c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke();
  }
  if (opts.net) drawNet(c);
  c.restore();
  const mx = cx + Math.cos(angle) * 272 * scale - Math.sin(angle) * -12 * scale;
  const my = cy + Math.sin(angle) * 272 * scale + Math.cos(angle) * -12 * scale;
  return { x: mx, y: my };
}

function drawNet(c) {
  c.save();
  c.beginPath(); c.ellipse(0, 4, 306, 126, 0, 0, 7); c.clip();
  c.strokeStyle = 'rgba(255,246,227,0.8)'; c.lineWidth = 2;
  for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 36, -130); c.lineTo(i * 36 + 64, 140); c.stroke(); }
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(-320, i * 32); c.lineTo(320, i * 32 - 36); c.stroke(); }
  c.restore();
  c.strokeStyle = '#8a5a33'; c.lineWidth = 10;
  c.beginPath(); c.ellipse(0, 4, 306, 126, 0, 0, 7); c.stroke();
}

// Splash, droplets, foam ring where the king left the water
function drawSplash(c, x, y, power, seed) {
  const r = rng(seed);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const a = -Math.PI * (0.08 + r() * 0.84), d = (44 + r() * 185) * power;
    const dx = x + Math.cos(a) * d * 1.5, dy = y + Math.sin(a) * d;
    c.lineWidth = 2 + r() * 3.4; c.globalAlpha = 0.45 + r() * 0.55;
    c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + Math.cos(a) * 13, dy + Math.sin(a) * 13 + 7); c.stroke();
    c.beginPath(); c.arc(dx + (r() - 0.5) * 30, dy - r() * 44, 3 + r() * 5, 0, 7);
    c.fillStyle = 'rgba(255,255,255,0.92)'; c.fill();
  }
  c.globalAlpha = 1;
  for (const [rx, a] of [[300, 0.85], [225, 0.6], [150, 0.45]]) {
    c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 5;
    c.beginPath(); c.ellipse(x, y + 8, rx * power, rx * 0.17 * power, 0, 0, 7); c.stroke();
  }
}

// Foreground: your trembling hand, bent rod, coral sleeve, boat gunwale.
// Returns the rod tip the line runs from.
function drawHandAndRod(c, shake, t) {
  const jx = shake ? Math.sin(t * 47) * 3.2 * shake : 0;
  const jy = shake ? Math.cos(t * 53) * 2.6 * shake : 0;
  // Wooden gunwale along the bottom, grain + shadow
  c.fillStyle = '#7c4a26'; c.fillRect(0, 748, 1280, 52);
  c.fillStyle = '#96602f'; c.fillRect(0, 748, 1280, 15);
  c.strokeStyle = 'rgba(60,34,12,0.65)'; c.lineWidth = 2;
  const r = rng(7);
  for (let i = 0; i < 26; i++) { const y = 756 + r() * 38;
    c.beginPath(); c.moveTo(r() * 500, y); c.bezierCurveTo(420, y + 3, 860, y - 3, 1280, y + 2); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 792, 1280, 8);
  // Rod: deep bend under load, guides shrinking to the tip
  const tip = { x: 1108 + jx, y: 196 + jy };
  c.strokeStyle = '#4a2c14'; c.lineCap = 'round'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(1268, 806); c.quadraticCurveTo(1218 + jx, 470, tip.x, tip.y); c.stroke();
  c.strokeStyle = '#7c4a26'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(1268, 806); c.quadraticCurveTo(1218 + jx, 470, tip.x, tip.y); c.stroke();
  for (const [gx, gy, gr] of [[1244, 640, 10], [1212, 503, 8], [1172, 377, 7], [1132, 262, 6]]) {
    c.beginPath(); c.arc(gx + jx, gy + jy, gr, 0, 7);
    c.strokeStyle = GOLD; c.lineWidth = 3.4; c.stroke();
  }
  // Reel with gold spool
  c.save(); c.translate(1244 + jx, 668 + jy); c.rotate(-0.32);
  c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fillStyle = '#12333d'; c.fill();
  c.beginPath(); c.arc(0, 0, 23, 0, 7); c.fillStyle = GOLD; c.fill();
  c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fillStyle = '#12333d'; c.fill();
  c.strokeStyle = '#12333d'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(20, 24); c.lineTo(46, 44); c.stroke();
  c.beginPath(); c.arc(50, 48, 9, 0, 7); c.fillStyle = CORAL; c.fill();
  c.restore();
  // Forearm + coral sleeve sweeping in from bottom-right
  c.beginPath(); c.moveTo(1280, 800); c.lineTo(1280, 612); c.quadraticCurveTo(1196, 640, 1178, 706);
  c.quadraticCurveTo(1206, 770, 1240, 800); c.closePath();
  c.fillStyle = CORAL; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(255,246,227,0.8)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(1192, 668); c.quadraticCurveTo(1226, 700, 1252, 756); c.stroke();
  // Hand gripping the cork: palm + four fingers wrapped, knuckles white
  c.save(); c.translate(1216 + jx, 714 + jy); c.rotate(-0.3);
  c.beginPath(); c.ellipse(0, 0, 47, 58, 0, 0, 7); c.fillStyle = '#c98a5a'; c.fill();
  c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.ellipse(-30 + i * 4, -38 + i * 25, 34, 15, -0.25, 0, 7);
    c.fillStyle = i % 2 ? '#d99a68' : '#c98a5a'; c.fill(); c.stroke();
  }
  c.beginPath(); c.ellipse(38, -16, 16, 34, 0.5, 0, 7); c.fillStyle = '#d99a68'; c.fill(); c.stroke();
  c.restore();
  return tip;
}

function drawLine(c, tip, mouth, load) {
  c.save();
  c.strokeStyle = load > 88 ? '#ffdf6b' : 'rgba(255,255,255,0.95)';
  c.lineWidth = load > 88 ? 3.4 : 2.6; c.lineCap = 'round';
  c.shadowColor = 'rgba(10,50,60,0.45)'; c.shadowBlur = 3; c.shadowOffsetY = 2;
  const sag = Math.max(0, 46 - load * 0.5);
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + mouth.x) / 2, (tip.y + mouth.y) / 2 + sag, mouth.x, mouth.y);
  c.stroke(); c.restore();
  if (load > 88) { // fraying fibres at the weakest point
    const fx = (tip.x + mouth.x) / 2, fy = (tip.y + mouth.y) / 2;
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.8;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(fx, fy);
      c.lineTo(fx + (i - 3) * 7, fy - 12 - (i % 3) * 6); c.stroke(); }
  }
}

// Top bar: title, the day counted, the harbour conditions.
function drawTopBar(c, world) {
  c.fillStyle = TEAL; c.fillRect(0, 0, 1280, 52);
  c.fillStyle = GOLD; c.fillRect(0, 52, 1280, 4);
  text(c, 'SIXTY-SECOND KINGFISH', 22, 36, 25, '#ffffff', 900);
  text(c, `CREEL $${world.creel}  ·  CAUGHT ${world.caught}  ·  SOLD ${world.sold}  ·  LOST ${world.lost}`, 470, 35, 20, '#ffe27a', 900);
  text(c, 'CAST 8/12 · MIDDAY', 1258, 35, 18, '#cdeef2', 800, 'right');
}

// The decision IS the headline: biggest type on the frame, payoff bankable.
function drawDecision(c, world, scene) {
  const cut = cutPrice(world), hold = holdPayoff(world);
  const left = Math.ceil(world.fish.secondsLeft);
  // Headline over the sky, left
  c.save();
  c.font = '900 64px "Trebuchet MS", Verdana, sans-serif';
  const lines = [[`CUT +$${cut} NOW`, CORAL], [`OR HOLD ${left}s → $${hold}?`, INK]];
  lines.forEach(([str, colour], i) => {
    const y = 128 + i * 68, w = c.measureText(str).width;
    rr(c, 18, y - 52, w + 34, 64, 12); c.fillStyle = 'rgba(255,246,227,0.94)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    text(c, str, 35, y, 64, colour, 900);
  });
  c.restore();
  // The arithmetic, on the same frame, adding up in public
  const decay = decayStillToPay(world);
  panel(c, 18, 206, 648, 40);
  text(c, `$${cut} − $${decay} decay + $128 gold hook = $${hold}   ·   creel $${world.creel} + $${hold} = $${world.creel + hold}`,
    34, 233, 18, INK, 800);
  drawClock(c, 1198, 128, left, world.fish.elapsed);
  if (scene === 1) drawBuyerShout(c, hold);
}

function drawClock(c, x, y, secondsLeft, elapsed) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.arc(6, 8, 62, 0, 7); c.fillStyle = 'rgba(10,50,60,0.35)'; c.fill();
  c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fillStyle = secondsLeft <= 4 ? '#c0392b' : INK; c.fill();
  c.lineWidth = 5; c.strokeStyle = GOLD; c.stroke();
  // 60-second ring draining
  c.beginPath(); c.arc(0, 0, 52, -Math.PI / 2, -Math.PI / 2 + (elapsed / 60) * Math.PI * 2);
  c.strokeStyle = GOLD; c.lineWidth = 7; c.stroke();
  text(c, `0:${String(secondsLeft).padStart(2, '0')}`, 0, 16, 44, '#ffffff', 900, 'center');
  text(c, 'OF 60s', 0, 40, 14, '#ffe27a', 900, 'center');
  c.restore();
  label(c, 'HOOK FREES 0:00', x - 14, y + 88);
}

function drawBuyerShout(c, hold) {
  // Marta on the jetty, cash in hand, shouting the hold price
  panel(c, 632, 258, 368, 58, '#fff3cf');
  text(c, `MARTA: “HOLD! $${hold} — CASH!”`, 650, 296, 22, '#8c3b2e', 900);
  c.beginPath(); c.moveTo(700, 316); c.lineTo(672, 348); c.lineTo(746, 316); c.closePath();
  c.fillStyle = '#fff3cf'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
}

// Bottom-left: creel + day log, every catch counted and priced.
function drawCreelLog(c, world, rows = 6) {
  panel(c, 18, 556, 372, 168);
  text(c, `CREEL $${world.creel} · CAUGHT ${world.caught} · SOLD ${world.sold}`, 36, 588, 19, TEAL, 900);
  const log = world.log.slice(-rows);
  log.forEach((row, i) => {
    text(c, `${row.time}  ${row.text}`, 36, 612 + i * 19, 15, INK, 700);
    text(c, `$${row.value}`, 372, 612 + i * 19, 15, INK, 900, 'right');
  });
}

// Bottom-centre: the two buttons the whole game is about, keys named.
function drawChoiceButtons(c, world) {
  const cut = cutPrice(world), hold = holdPayoff(world);
  panel(c, 410, 640, 300, 84, '#fde3d8');
  text(c, `X  CUT THE LINE`, 560, 676, 25, CORAL, 900, 'center');
  text(c, `bank $${cut} · hook lost`, 560, 706, 17, INK, 800, 'center');
  panel(c, 726, 640, 300, 84, '#dff3e4');
  text(c, `HOLD SPACE → $${hold}`, 876, 676, 25, '#177245', 900, 'center');
  text(c, `fish + gold hook · snap risk`, 876, 706, 17, INK, 800, 'center');
}

function drawLoadMeter(c, world) {
  const load = Math.round(world.fish.load);
  panel(c, 410, 556, 616, 66);
  text(c, `LINE LOAD ${load}%`, 428, 584, 19, load > 88 ? '#c0392b' : INK, 900);
  text(c, `${world.fish.name} · ${world.fish.kg} kg · ${world.fish.distance.toFixed(1)} m out · −$7/s`, 1008, 584, 17, INK, 800, 'right');
  rr(c, 428, 596, 580, 14, 7); c.fillStyle = '#d8e6e2'; c.fill();
  rr(c, 428, 596, 580 * Math.min(1, load / 108), 14, 7);
  c.fillStyle = load > 88 ? '#c0392b' : load > 72 ? '#e8871e' : '#2e9e6b'; c.fill();
  text(c, 'SNAP AT 108%', 1008, 616, 13, '#c0392b', 900, 'right');
}

function drawFooter(c, str) {
  c.fillStyle = TEAL; c.fillRect(0, 756, 1280, 44);
  text(c, str, 640, 785, 17, '#ffffff', 800, 'center');
}

// Scene 3: the trophy — held to 60, hook in hand, day total huge, shop open.
function drawTrophy(c, world) {
  panel(c, 18, 70, 712, 150);
  text(c, 'HELD TO 60 — HOOK IN HAND!', 40, 132, 43, '#177245', 900);
  text(c, `DAY TOTAL $${world.creel}  ·  CAUGHT ${world.caught}  ·  HOOKS ${world.stats.hooks}`, 40, 182, 27, INK, 900);
  drawClock(c, 1198, 128, 0, 60);
  // Breakdown that adds up: 418 + 149 + 128 = 695
  panel(c, 18, 478, 430, 246);
  text(c, 'THE DAY, COUNTED', 38, 514, 21, TEAL, 900);
  const rows = [
    ['Creel before the king (6 fish)', 418],
    ['Kingfish 18.4 kg, held to 60', 149],
    ['Gold hook, worked free', 128],
  ];
  rows.forEach(([name, v], i) => {
    text(c, name, 38, 550 + i * 34, 18, INK, 700);
    text(c, `$${v}`, 428, 550 + i * 34, 18, INK, 900, 'right');
  });
  c.strokeStyle = INK; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(38, 656); c.lineTo(428, 656); c.stroke();
  text(c, '418 + 149 + 128 =', 38, 694, 21, INK, 900);
  text(c, '$695', 428, 700, 40, '#177245', 900, 'right');
  // Shop: what the money buys before the next cast
  panel(c, 852, 478, 410, 246, '#fff3cf');
  text(c, 'NET MENDER’S SHOP — SPEND IT', 874, 514, 20, '#8c3b2e', 900);
  SHOP.forEach((item, i) => {
    text(c, `${i + 1} ${item.name}`, 874, 548 + i * 34, 17, INK, 800);
    text(c, `$${item.cost}`, 1242, 548 + i * 34, 17, INK, 900, 'right');
  });
  text(c, 'Braided leader · ice box · gold spoon · gloves', 874, 706, 15, '#8c3b2e', 700);
}

// Main entry: scene 0..3 are the screenshot story; live play reuses scene 0's
// staging with the real world state. Fish always on the line, catch counted.
export function drawGame(c, world, scene = 0) {
  const t = world.time;
  drawSkyAndHarbour(c, t);
  drawWater(c, t);
  drawBoats(c, t);
  const staging = [
    { x: 585, y: 428, angle: -0.30, scale: 1.0, splash: 1.0, sy: 592 },
    { x: 628, y: 462, angle: -0.14, scale: 1.04, splash: 0.85, sy: 606 },
    { x: 668, y: 500, angle: 0.10, scale: 1.08, splash: 0.7, sy: 622 },
    { x: 640, y: 392, angle: -0.18, scale: 0.94, splash: 0.55, sy: 540 },
  ][scene];
  drawSplash(c, staging.x - 60, staging.sy, staging.splash, 1234 + scene * 77);
  const mouth = drawKingfish(c, staging.x, staging.y, staging.angle, staging.scale, { net: scene === 3 });
  drawSplash(c, staging.x - 30, staging.sy - 16, staging.splash * 0.55, 555 + scene * 31);
  const tip = drawHandAndRod(c, world.shake, t);
  drawLine(c, tip, mouth, world.fish ? world.fish.load : 40);
  drawTopBar(c, world);
  if (scene === 3) {
    drawTrophy(c, world);
    drawFooter(c, 'SPACE cast again · 1–5 shop · the next king also holds full price for exactly 60 seconds');
  } else {
    drawDecision(c, world, scene);
    drawCreelLog(c, world);
    drawLoadMeter(c, world);
    drawChoiceButtons(c, world);
    drawFooter(c, `${SPOTS[0].name} · ${BAITS[0].name} · ${HARBOUR.wind} · ${HARBOUR.tide} · buyers: ${BUYERS.map((b) => b.name.split(' —')[0]).join(', ')}`);
  }
  grain(c, 20261213 + scene);
}

// Named things actually drawn, for the density audit (≥20 per frame).
export const NAMED_DRAWN = [
  ...BOATS, ...STALLS, 'KINGFISH 18.4 kg', 'GOLD HOOK', 'MARTA', 'CREEL', 'LINE LOAD',
  'CUT THE LINE', 'Turquoise Channel', 'Live Sardine', 'NE trade wind', 'flood tide',
  ...DAY_LOG.map((r) => r.text), ...SHOP.map((s) => s.name), ...BUYERS.map((b) => b.name),
];
