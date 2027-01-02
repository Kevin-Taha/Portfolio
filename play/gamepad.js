// The drawn gamepad can be played, with a mouse, a finger, or a real controller.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const pad = document.querySelector('.pad');
  const body = pad.querySelector(':scope > g');
  const link = pad.closest('a');
  const dial = pad.querySelector('.radial');
  const pick = pad.querySelector('.pick');
  const sticks = [...pad.querySelectorAll('.stick')];
  const [top, right, left, bottom] = pad.querySelectorAll('.keys circle');

  const style = document.createElement('style');
  style.textContent = `
    .scene a:hover { text-decoration: none; }
    .arm { fill: var(--sun); stroke: none; opacity: 0; }
    .arm.down { opacity: 1; }
    .pad .key, .pad .shoulder { transition: transform 90ms ease-out; }
    .pad .key.down { fill: var(--ink); transform: translateY(2px); }
    .pad .shoulder.down { transform: translateY(5px); }
    .touch { fill: transparent; stroke: none; cursor: pointer; }
    .touch.grip { cursor: grab; touch-action: none; }
    .typed { font: 400 27px Marcellus, Georgia, serif; fill: var(--ink); stroke: none; text-anchor: middle; user-select: none; transition: opacity 500ms ease-out; }
    @media (prefers-reduced-motion: no-preference) {
      .typed { animation: type 420ms cubic-bezier(0.34, 1.5, 0.5, 1) backwards; }
      @keyframes type { from { opacity: 0; transform: translateY(60px) scale(0.3); } }
    }`;
  document.head.append(style);

  function shape(parent, name, attributes) {
    const element = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    parent.append(element);
    return element;
  }

  // Split the shoulder buttons so each can move alone.
  const shoulders = body.firstElementChild;
  const halves = shoulders.getAttribute('d').split(/(?=M)/).map(d => {
    const half = shoulders.cloneNode();
    half.setAttribute('d', d);
    half.setAttribute('class', 'shoulder');
    shoulders.before(half);
    return half;
  });
  shoulders.remove();

  const arm = (x, y, w, h) => shape(body, 'rect', { class: 'arm', x, y, width: w, height: h });
  const arms = [arm(65, 27, 11, 12), arm(65, 50, 11, 12), arm(53, 39, 12, 11), arm(76, 39, 12, 11)];
  const home = [...body.querySelectorAll(':scope > circle')].find(circle => circle.getAttribute('cx') === '120');
  for (const key of [top, right, left, bottom, home]) key.classList.add('key');
  // Indexes follow the browser's standard gamepad layout.
  const buttons = { 0: bottom, 1: right, 2: left, 3: top, 4: halves[0], 5: halves[1], 6: halves[0], 7: halves[1],
    8: home, 9: home, 12: arms[0], 13: arms[1], 14: arms[2], 15: arms[3], 16: home };

  // Every press types the next letter above the radial keyboard.
  const word = 'hello';
  let letters = [], clearing;
  function type() {
    if (letters.length === word.length) wipe();
    const i = letters.length;
    const letter = shape(dial, 'text', { class: 'typed', x: (i - 2) * 19, y: -74 });
    letter.textContent = word[i];
    letters.push(letter);
    clearTimeout(clearing);
    clearing = setTimeout(wipe, 2600);
  }
  function wipe() {
    for (const letter of letters) {
      letter.style.opacity = 0;
      setTimeout(() => letter.remove(), 500);
    }
    letters = [];
  }

  function tilt(i, x, y) {
    const reach = Math.hypot(x, y);
    if (reach < 0.15) {
      sticks[i].style.removeProperty('transform');
    } else {
      const limit = Math.max(1, reach);
      sticks[i].style.setProperty('transform', `translate(${x / limit * 7}px, ${y / limit * 7}px)`, 'important');
    }
    return reach;
  }
  function aim(x, y) {
    const turn = Math.round((Math.atan2(y, x) * 180 / Math.PI + 45) / 45) * 45;
    pick.style.setProperty('animation', 'none', 'important');
    pick.style.setProperty('transform', `rotate(${turn}deg)`, 'important');
  }
  function rest() {
    pick.style.removeProperty('animation');
    pick.style.removeProperty('transform');
  }

  // Mouse and touch
  function control(x, y, r, press, grip) {
    const spot = shape(body, 'circle', { class: `touch${grip ? ' grip' : ''}`, cx: x, cy: y, r });
    spot.addEventListener('pointerdown', event => {
      event.preventDefault();
      spot.setPointerCapture(event.pointerId);
      press(event);
    });
    spot.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
    });
    return spot;
  }
  function tap(element, x, y, r) {
    const spot = control(x, y, r, () => {
      element.classList.add('down');
      type();
    });
    for (const name of ['pointerup', 'pointercancel']) spot.addEventListener(name, () => element.classList.remove('down'));
  }
  tap(top, 176, 29, 10); tap(right, 191, 44, 10); tap(left, 161, 44, 10); tap(bottom, 176, 59, 10); tap(home, 120, 40, 10);
  tap(arms[0], 70.5, 30, 8); tap(arms[1], 70.5, 59, 8); tap(arms[2], 56, 44.5, 8); tap(arms[3], 85, 44.5, 8);
  tap(halves[0], 68, 9, 10); tap(halves[1], 172, 9, 10);
  sticks.forEach((stick, i) => {
    const x = [92, 148][i];
    const move = event => {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(body.getScreenCTM().inverse());
      const dx = (point.x - x) / 16, dy = (point.y - 77) / 16;
      if (tilt(i, dx, dy) > 0.15) aim(dx, dy);
    };
    const spot = control(x, 78, 15, move, true);
    spot.addEventListener('pointermove', event => { if (spot.hasPointerCapture(event.pointerId)) move(event); });
    for (const name of ['pointerup', 'pointercancel']) spot.addEventListener(name, () => { tilt(i, 0, 0); rest(); });
  });
  link.addEventListener('dragstart', event => event.preventDefault());
  // A missed button shouldn't leave the page. The note still links to GitHub.
  link.addEventListener('click', event => event.preventDefault());

  // A real controller. Browsers reveal one only after a button is pressed.
  const chapter = document.querySelector('#projects');
  let polling = false, held = new Set();
  function poll() {
    const device = [...navigator.getGamepads()].find(Boolean);
    if (!device || !chapter.open) {
      polling = false;
      for (const element of Object.values(buttons)) element.classList.remove('down');
      held = new Set();
      tilt(0, 0, 0); tilt(1, 0, 0); rest();
      return;
    }
    const [lx = 0, ly = 0, rx = 0, ry = 0] = device.axes;
    const a = tilt(0, lx, ly), b = tilt(1, rx, ry);
    if (Math.max(a, b) > 0.3) b >= a ? aim(rx, ry) : aim(lx, ly);
    else rest();
    const now = new Set(device.buttons.flatMap((button, i) => button.pressed && buttons[i] ? [i] : []));
    const down = new Set([...now].map(i => buttons[i]));
    for (const element of Object.values(buttons)) element.classList.toggle('down', down.has(element));
    for (const i of now) if (!held.has(i)) type();
    held = now;
    requestAnimationFrame(poll);
  }
  function start() {
    if (polling || !chapter.open || ![...navigator.getGamepads()].some(Boolean)) return;
    polling = true;
    requestAnimationFrame(poll);
  }
  addEventListener('gamepadconnected', start);
  chapter.addEventListener('toggle', start);
})();
