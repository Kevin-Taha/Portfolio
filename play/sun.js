// Drag the sun below the horizon to bring on the other palette. A click still switches at once.
(() => {
  const page = document.documentElement;
  const sun = document.querySelector('.sun');
  const handle = sun.querySelector('button');
  const sky = document.querySelector('.sky');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const inks = ['--ink', '--ink-mid', '--ink-far', '--secondary', '--petal-ink'];
  const names = [...inks, '--zenith', '--halo-1', '--halo-2', '--halo-3', '--halo-4', '--halo-5', '--halo-6', '--sky', '--cloud',
    '--page-shade', '--far', '--mid', '--mid-shade', '--sand', '--sand-shade', '--coral', '--coral-shade', '--leaf', '--sun',
    '--sun-shade', '--ring', '--petals', '--petals-2'];
  const style = document.createElement('style');
  style.textContent = '.sun button { cursor: grab; touch-action: none; } .sun button:active { cursor: grabbing; }';
  document.head.append(style);

  const read = () => Object.fromEntries(names.map(name => [name, getComputedStyle(page).getPropertyValue(name).trim()]));
  let from, to, range, startY, drop = 0, dragging = false, moved = false, run = 0;

  function place(next) {
    drop = next;
    sun.style.translate = next ? `0 ${next}px` : '';
    // A moved element paints on top, so send it back behind the canyon.
    sun.style.zIndex = next ? -1 : '';
  }
  function show(next) {
    place(next);
    const t = Math.max(0, Math.min(1, drop / range));
    // Text changes over quickly, so it is never the same shade as the page for long.
    const quick = Math.max(0, Math.min(1, (t - 0.48) / 0.04));
    for (const name of names) {
      const amount = inks.includes(name) ? quick : t;
      page.style.setProperty(name, `color-mix(in oklab, ${to[name]} ${(amount * 100).toFixed(1)}%, ${from[name]})`);
    }
  }
  function clear() {
    for (const name of names) page.style.removeProperty(name);
  }
  function slide(start, end, time, step, done) {
    const mine = ++run;
    if (calm.matches) { step(end); return done(); }
    let began;
    requestAnimationFrame(function frame(now) {
      if (mine !== run) return;
      began ??= now;
      const t = Math.min(1, (now - began) / time);
      step(start + (end - start) * (1 - (1 - t) ** 3));
      t < 1 ? requestAnimationFrame(frame) : done();
    });
  }

  handle.addEventListener('pointerdown', event => {
    moved = false;
    if (event.button || drop) return;
    dragging = true;
    startY = event.clientY;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (!dragging) return;
    const distance = event.clientY - startY;
    if (!moved) {
      if (distance < 6) return;
      moved = true;
      from = read();
      page.classList.toggle('twilight');
      to = read();
      page.classList.toggle('twilight');
      const box = handle.getBoundingClientRect();
      range = Math.max(120, sky.getBoundingClientRect().bottom - box.top);
    }
    show(Math.max(0, Math.min(range, distance)));
  });
  function release() {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    setTimeout(() => { moved = false; });
    if (drop / range < 0.45) {
      slide(drop, 0, 420, show, clear);
      return;
    }
    slide(drop, range, 380, show, () => {
      clear();
      turnPalette();
      // The other light rises where this one set.
      slide(range, 0, 900, place, () => {});
    });
  }
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  // Ending a drag also fires a click, which would switch the palette a second time.
  sun.addEventListener('click', event => {
    if (moved || drop) event.stopImmediatePropagation();
  }, true);
})();
