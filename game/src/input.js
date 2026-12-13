// Input: keyboard + mouse. SPACE cast/strike/reel, X cut the line,
// A/D yield or lean, 1-5 shop, click CUT / HOLD buttons or the water.
export function createInput(canvas, handlers) {
  const keys = new Set();
  const down = (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); handlers.primary(); }
    if (e.code === 'KeyX') handlers.cut();
    if (e.code === 'KeyR') handlers.restart();
    if (/^Digit[1-5]$/.test(e.code)) handlers.shop(Number(e.code.slice(5)) - 1);
  };
  const up = (e) => keys.delete(e.code);
  const click = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 800;
    if (y > 640 && y < 724 && x > 410 && x < 710) handlers.cut();
    else if (y > 640 && y < 724 && x >= 726 && x < 1026) handlers.primary();
    else handlers.primary();
  };
  addEventListener('keydown', down);
  addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', click);
  return {
    get reel() { return keys.has('Space'); },
    get yield() { return keys.has('KeyA') || keys.has('ArrowLeft'); },
    get lean() { return keys.has('KeyD') || keys.has('ArrowRight'); },
  };
}
