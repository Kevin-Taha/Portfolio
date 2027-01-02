// Small things to find in the scenery.
(() => {
  const page = document.documentElement;
  const sky = document.querySelector('.sky');
  const work = document.querySelector('#work');
  const about = document.querySelector('#about');
  const garden = document.querySelector('.garden');
  const petals = [...garden.querySelectorAll('.bloom .petal')];
  const fossil = garden.querySelector('.fossil');
  // The traveler's trail and shadow stay on the hill when he moves.
  const traveler = [...document.querySelector('.traveler').children].slice(2);
  const dune = sky.querySelector('.near > path[d^="M1120 339"]');
  const outpost = sky.querySelector('.outpost');
  const signal = document.querySelector('.traveler .signal');
  const scarf = document.querySelector('.scarf');
  const spindrift = sky.querySelectorAll('.spindrift path');
  const projects = document.querySelector('.sand');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Each cloud is a shape followed by its ink lines. The birds are the last path beside the text.
  const groups = [...sky.querySelectorAll('.clouds, .near-text, .low-clouds')];
  const clouds = groups.flatMap(group => [...group.children]
    .filter(path => path.getAttribute('fill') === 'var(--cloud)')
    .map(path => [path, path.nextElementSibling].filter(element => element?.matches('path.fine') || element === path)));
  const birds = sky.querySelector('.near-text').lastElementChild;

  const ns = 'http://www.w3.org/2000/svg';
  const smoke = document.createElementNS(ns, 'g');
  smoke.setAttribute('class', 'smoke');
  smoke.innerHTML = '<circle cx="1181.5" cy="290" r="2.4"/><circle cx="1181.5" cy="290" r="3.2"/><circle cx="1181.5" cy="290" r="2.8"/>';
  outpost.append(smoke);

  // The fox waits behind the dune, which hides it until it looks out.
  const fox = document.createElementNS(ns, 'g');
  fox.setAttribute('class', 'fox');
  fox.innerHTML = `<g transform="translate(1352 263) scale(.6)">
    <path fill="var(--sun)" d="M-8-2V30H8V-2Z"/>
    <path fill="var(--sun)" d="M-12-10L-11-25-4-18Q0-19 4-18L11-25 12-10Q9 1 0 5-9 1-12-10Z"/>
    <path fill="var(--cloud)" stroke="none" d="M-11.5-8Q-5-8-2-2L0 1 2-2Q5-8 11.5-8 8 1 0 4.500-8 1-11.5-8Z"/>
    <path stroke-width="3" d="M-4.500-10h0M4.500-10h0M0 3h0"/>
  </g>`.replace(/(\.5)00/g, '$1');
  dune.before(fox);

  // Tilt the whole sand surface, including its grains, away from the viewer.
  const ground = document.createElement('div');
  ground.className = 'sand-ground';
  ground.setAttribute('aria-hidden', 'true');
  const paper = document.createElementNS(ns, 'svg');
  paper.setAttribute('class', 'sand-paper');
  // A single boot sole, mirrored for the other foot. Light catches the same
  // edge of each impression regardless of which way the trail turns.
  paper.innerHTML = `
    <defs>
      <pattern id="grit" width="163" height="109" patternUnits="userSpaceOnUse"></pattern>
      <path id="boot-print" fill="black" stroke="none"
        d="M-.6-1.4Q.7-2.5 3-2.2C5.5-2 5.7 1.4 3.2 2Q1.3 2.5-.6 1.6Z
           M-2-1.35V1.55Q-5.1 2-4.9-.2Q-4.7-1.9-2-1.35Z"/>
      <filter id="sand-cut" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation=".36" result="cut"/>
        <feOffset dx=".65" dy=".95" result="shift"/>
        <feComposite in="cut" in2="shift" operator="arithmetic" k2=".84" k3="-.56" result="shade"/>
        <feFlood class="sand-shadow"/>
        <feComposite in2="shade" operator="in" result="wall"/>
        <feComposite in="shift" in2="cut" operator="out" result="rim"/>
        <feFlood class="sand-light" flood-opacity=".55"/>
        <feComposite in2="rim" operator="in" result="lip"/>
        <feMerge><feMergeNode in="wall"/><feMergeNode in="lip"/></feMerge>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#grit)" stroke="none"/>`;
  const grit = paper.querySelector('#grit');
  for (const color of ['var(--ink-mid)', 'var(--petals-2)']) {
    const grains = document.createElementNS(ns, 'path');
    grains.setAttribute('stroke', color);
    grains.setAttribute('d', Array.from({ length: 135 }, () =>
      `M${Math.floor(Math.random() * 163)} ${Math.floor(Math.random() * 109)}h${Math.random() < .15 ? 1 : 0}`).join(''));
    grit.append(grains);
  }
  ground.append(paper);
  projects.prepend(ground);
  const bank = document.createElementNS(ns, 'g');
  bank.innerHTML = `
    <defs><clipPath id="dune-edge"><use href="#dune"/></clipPath></defs>
    <rect x="1120" y="214" width="1480" height="140" fill="url(#grit)" stroke="none"/>`;
  dune.id = 'dune';
  bank.setAttribute('clip-path', 'url(#dune-edge)');
  dune.parentNode.append(bank);

  const style = document.createElement('style');
  style.textContent = `
    /* The canyon scales its groups from a shared point. The fox needs its own. */
    .vista .fox g { transform-origin: 0 0; }
    .sand { isolation: isolate; }
    .sand, #projects summary, #projects:not([open]) summary::after { cursor: crosshair; }
    #projects h2 { cursor: pointer; }
    #projects p { cursor: auto; }
    .sand-ground {
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      overflow: hidden;
      container-type: size;
      mask-image: linear-gradient(to bottom, #0009, black 75%);
    }
    .sand-paper {
      top: 0;
      left: -10%;
      width: 120%;
      height: 150%;
      transform-origin: 50% 0;
      transform: perspective(200cqh) rotateX(75deg) translateX(calc(var(--look, 0) * -5px));
    }
    .sand, .sky { touch-action: pan-y pinch-zoom; }
    main.tracking { user-select: none; cursor: crosshair; }
    #grit { stroke-width: 1; stroke-opacity: .055; }
    .footprints { filter: url(#sand-cut); opacity: .32; }
    .vista .footprints { opacity: .22; }
    .sand-shadow { flood-color: #914917; }
    .sand-light { flood-color: #fff4d2; }
    .twilight .sand-shadow { flood-color: #071c22; }
    .twilight .sand-light { flood-color: var(--ink-far); }
    .fox { stroke-width: 1.9; }
    .fox path { vector-effect: none; }
    .outpost .windows { transition: fill 200ms ease-out; }
    .outpost.lit .windows { fill: #ffd34d; }
    .twilight .outpost.lit .windows { filter: drop-shadow(0 0 4px #ffd34d); }
    .outpost:focus-visible {
      outline: 2px dashed var(--ink);
      outline-offset: 4px;
    }
    .smoke { display: none; fill: var(--cloud); stroke-width: 0.7; }
    .lit .smoke { display: inline; }
    .smoke circle { transform-box: fill-box; transform-origin: center; }
    .smoke circle:nth-child(2) { transform: translate(3px, -8px); }
    .smoke circle:nth-child(3) { transform: translate(8px, -16px); }
    .falling-star { position: absolute; z-index: -1; width: 150px; height: 2px; margin: -1px 0 0 -150px; border-radius: 2px; pointer-events: none; background: linear-gradient(to right, transparent, var(--sun)); transform-origin: right; opacity: 0; }
    @media (prefers-reduced-motion: no-preference) {
      main:not(.tracking) .sand-paper { transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1); }
      .scarf { transform-origin: 1302px 27px; }
      .smoke circle { animation: puff 3.3s linear infinite backwards; }
      .smoke circle:nth-child(2) { animation-delay: 1.1s; }
      .smoke circle:nth-child(3) { animation-delay: 2.2s; }
      @keyframes puff { from { opacity: 0; transform: scale(0.5); } 20% { opacity: 1; } to { opacity: 0; transform: translate(11px, -24px) scale(1.7); } }
    }`;
  document.head.append(style);

  let walk, eraseTimer, dragged;
  // A gust crosses the canyon, catches the scarf, then reaches the garden.
  let breezeTimer;
  let gust = [];
  function breeze() {
    sweep();
    gust = [...spindrift].map((line, i) => line.animate({
      strokeDasharray: ['0 1.3', '.18 1.3', '.1 1.3', '0 1.3'],
      strokeDashoffset: [0, -.24, -.68, -1],
      opacity: [0, .72, .54, 0]
    }, { duration: 2100 - i * 160, delay: i * 210 }));
    gust.push(scarf.animate({
      rotate: ['0deg', '-29deg', '-10deg', '-23deg', '3deg', '0deg'],
      offset: [0, .24, .42, .56, .83, 1],
      easing: 'ease-in-out'
    }, { delay: 1220, duration: 1850 }));
    // Add the bend to the existing folded scale or pointer-driven lean.
    const plant = garden.querySelector(about.open ? '.bloom' : '.seedling');
    const angle = about.open ? 4 : 13;
    gust.push(plant.animate({
      transform: [0, angle, angle * .45, angle * .7, 0].map(a => `rotate(${a}deg)`),
      easing: 'ease-in-out'
    }, { delay: 1980, duration: 2400, composite: 'add' }));
    breezeTimer = setTimeout(breeze, 11500 + Math.random() * 9000);
  }
  function syncBreeze() {
    clearTimeout(breezeTimer);
    for (const motion of gust) motion.cancel();
    if (calm.matches) sweep();
    if (!calm.matches && !document.hidden) breezeTimer = setTimeout(breeze, 1200);
  }
  calm.addEventListener('change', syncBreeze);
  document.addEventListener('visibilitychange', syncBreeze);
  syncBreeze();

  // Wait for a pause, then answer the last few taps from the opposite ridge.
  let beats = [], replyTimer;
  function cancelReply() {
    clearTimeout(replyTimer);
    for (const pulse of signal.getAnimations()) pulse.cancel();
  }
  function answer() {
    const rhythm = beats;
    beats = [];
    if (rhythm.length < 3) return;
    if (calm.matches) {
      signal.animate({ opacity: [1, 1] }, 1600);
      return;
    }
    let delay = 0;
    rhythm.forEach((beat, i) => {
      // Keep even a burst of quick taps below three flashes per second.
      if (i) delay += Math.max(340, beat - rhythm[i - 1]);
      signal.animate({ opacity: [0, 1, 0], offset: [0, 0.22, 1] }, { delay, duration: 300 });
    });
  }
  function flashOutpost() {
    outpost.setAttribute('aria-pressed', String(outpost.classList.toggle('lit')));
    if (!page.classList.contains('twilight')) return;
    cancelReply();
    beats.push(performance.now());
    if (beats.length > 6) beats.shift();
    replyTimer = setTimeout(answer, 850);
  }
  outpost.ownerSVGElement.removeAttribute('aria-hidden');
  outpost.setAttribute('role', 'button');
  outpost.setAttribute('aria-label', 'Toggle outpost lights');
  outpost.setAttribute('aria-pressed', 'false');
  outpost.addEventListener('click', event => {
    event.stopPropagation();
    flashOutpost();
  });
  outpost.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) flashOutpost();
  });
  function syncOutpost() {
    outpost.setAttribute('tabindex', work.open ? '0' : '-1');
    outpost.setAttribute('aria-hidden', String(!work.open));
  }
  work.addEventListener('toggle', syncOutpost);
  syncOutpost();
  new MutationObserver(() => {
    cancelReply();
    beats = [];
  }).observe(sky.querySelector('.sun button'), { attributeFilter: ['aria-pressed'] });

  const inside = (element, event, room) => {
    const box = element.getBoundingClientRect();
    return box.width + box.height > 0 && event.clientX > box.left - room && event.clientX < box.right + room &&
      event.clientY > box.top - room && event.clientY < box.bottom + room;
  };
  // The scenery sits behind the text, so look for it by position.
  function find(event) {
    if (!event.target.closest?.('main, header') || event.target.closest('a, button, h1, h2, p, .note-card')) return null;
    if (traveler.some(part => inside(part, event, 4))) return 'traveler';
    if (about.open && petals.some(petal => inside(petal, event, 0))) return 'flower';
    if (about.open && inside(fossil, event, 4)) return 'fossil';
    // Touch browsers can snap a tap on the windows to the Projects summary just below.
    if (work.open && inside(outpost, event, event.pointerType === 'touch' ? 12 : 8)) return 'outpost';
    if (!work.open || !event.target.closest('.sky, header')) return null;
    if (inside(birds, event, 8)) return 'birds';
    const cloud = clouds.find(([shape]) => inside(shape, event, 4));
    if (cloud) return cloud;
    // Empty sky level with the heading still folds the chapter.
    if (event.target.closest('summary')) return null;
    if (dune.isPointInFill(new DOMPoint(event.clientX, event.clientY).matrixTransform(dune.getScreenCTM().inverse()))) return 'fox';
    // Open sky is anything above the big mesa, or left of the spires and above the ground.
    const mesa = sky.querySelector('.near path').getBoundingClientRect();
    const open = event.clientY < mesa.top || (event.clientX < mesa.left - 40 && event.clientY < mesa.bottom - 60);
    return open && document.documentElement.classList.contains('twilight') ? 'star' : null;
  }

  function sweep() {
    for (const trail of document.querySelectorAll('.footprints')) {
      if (trail === walk?.trail) continue;
      if (calm.matches) {
        trail.remove();
        continue;
      }
      const left = trail.getBoundingClientRect().left;
      const fade = trail.animate({ opacity: 0 },
        { delay: 1200 * Math.max(0, left / innerWidth), duration: 1250, easing: 'ease-in' });
      fade.onfinish = () => trail.remove();
    }
  }

  // getScreenCTM handles the canyon's 2D transforms. On the tilted ground
  // undo the perspective divide first, then the horizontal parallax.
  function groundPoint(surface, x, y) {
    if (surface === bank) return new DOMPoint(x, y).matrixTransform(bank.getScreenCTM().inverse());
    const bounds = ground.getBoundingClientRect();
    const matrix = new DOMMatrixReadOnly(getComputedStyle(paper).transform);
    // A captured pointer can go above the vanishing point. Clip just off the sand.
    const screenY = Math.max(-10, Math.min(bounds.height + 10, y - bounds.top));
    const localY = screenY / (matrix.m22 - screenY * matrix.m24);
    const center = bounds.left + bounds.width / 2;
    const localX = (x - center) * (1 + localY * matrix.m24) - matrix.m41;
    return new DOMPoint(paper.clientWidth / 2 + localX, localY);
  }

  // Measure strides on the ground, not in screen pixels or pointer events.
  function leaveTracks(point) {
    const { last, trail } = walk;
    const dx = point.x - last.x, dy = point.y - last.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    while (walk.nextStep <= distance) {
      const t = walk.nextStep / distance;
      const x = last.x + dx * t, y = last.y + dy * t;
      const foot = document.createElementNS(ns, 'use');
      foot.setAttribute('href', '#boot-print');
      foot.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(1 ${walk.side}) translate(0 3) rotate(7)`);
      trail.append(foot);
      walk.side *= -1;
      walk.nextStep += 17;
    }
    walk.nextStep -= distance;
    walk.last = point;
  }

  const main = document.querySelector('main');
  main.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || walk) return;
    dragged = false;
    if (event.target.closest('a, button, h2, p, [data-note]')) return;
    const found = find(event);
    const surface = found === 'fox' ? bank : !found && projects.contains(event.target) ? paper : null;
    if (!surface) return;
    walk = { id: event.pointerId, surface, x: event.clientX, y: event.clientY, side: -1, nextStep: 0 };
    // Hold the plane still while the pointer is in contact with it.
    if (surface === paper) paper.style.transform = getComputedStyle(paper).transform;
    main.classList.add('tracking');
  });
  main.addEventListener('pointermove', event => {
    if (event.pointerId !== walk?.id || !event.buttons) return;
    const { surface, x, y } = walk;
    if (!walk.trail) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 5) return;
      main.setPointerCapture(event.pointerId);
      walk.last = groundPoint(surface, x, y);
      walk.trail = document.createElementNS(ns, 'g');
      walk.trail.setAttribute('class', 'footprints');
      surface.append(walk.trail);
    }
    leaveTracks(groundPoint(surface, event.clientX, event.clientY));
  });
  function lift(event) {
    if (event.pointerId !== walk?.id) return;
    main.classList.remove('tracking');
    if (walk.surface === paper) paper.style.removeProperty('transform');
    if (walk.trail && calm.matches) {
      clearTimeout(eraseTimer);
      eraseTimer = setTimeout(sweep, 15000);
    }
    dragged = Boolean(walk.trail);
    walk = null;
  }
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointercancel', lift);
  main.addEventListener('lostpointercapture', event => {
    if (event.target === main) lift(event);
  });
  // A drag shouldn't also fold Projects or wake the fox.
  main.addEventListener('click', event => {
    if (!dragged || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
    dragged = false;
  }, true);

  function puff() {
    const pattern = garden.querySelector('.seed');
    for (let i = 0; i < 11; i++) {
      const place = document.createElementNS(ns, 'g');
      place.setAttribute('transform', 'translate(1200 62)');
      const seed = pattern.cloneNode(true);
      seed.removeAttribute('class');
      place.append(seed);
      garden.append(place);
      const angle = Math.PI * (1.02 + i / 10 * 0.96), reach = 78 + Math.random() * 46;
      const x = Math.cos(angle) * reach, y = Math.sin(angle) * reach * 0.8;
      seed.animate({
        opacity: [0, 1, 1, 0],
        transform: ['scale(0.3)', `translate(${x}px, ${y}px) rotate(${x / 4}deg)`, `translate(${x - 40}px, ${y + 8}px) rotate(-12deg)`, `translate(${x - 130}px, ${y + 46}px) rotate(10deg)`],
        offset: [0, 0.25, 0.55, 1]
      }, { duration: 2600 + Math.random() * 1200, easing: 'ease-out', fill: 'both' }).finished.finally(() => place.remove());
    }
  }

  document.addEventListener('pointermove', event => {
    const found = find(event);
    page.style.cursor = found === 'fox' ? 'crosshair' : found && found !== 'star' ? 'pointer' : '';
  });
  document.addEventListener('click', event => {
    const found = find(event);
    if (!found) return;
    event.preventDefault();
    if (found === 'outpost') return flashOutpost();
    if (calm.matches) return;
    if (found === 'traveler') {
      for (const part of traveler) {
        part.animate({ translate: ['0 0', '0 -9px', '0 0', '0 -5px', '0 0'], offset: [0, 0.28, 0.56, 0.78, 1] }, { duration: 760, easing: 'ease-in-out' });
      }
      return;
    }
    if (found === 'flower') return puff();
    if (found === 'fossil') {
      fossil.style.transformBox = 'fill-box';
      fossil.style.transformOrigin = '40% 45%';
      fossil.animate({ transform: ['rotate(0)', 'rotate(-385deg)', 'rotate(-352deg)', 'rotate(-360deg)'], offset: [0, 0.7, 0.87, 1] }, { duration: 1500, easing: 'ease-in-out' });
      return;
    }
    if (found === 'fox') {
      if (fox.getAnimations().length) return;
      // Up for a look, a quick duck, then another look.
      fox.animate({ translate: ['0 0', '0 -34px', '0 -34px', '0 -14px', '0 -36px', '0 -36px', '0 0'], offset: [0, 0.12, 0.42, 0.5, 0.58, 0.88, 1] }, { duration: 3200, easing: 'ease-in-out' });
      return;
    }
    if (found === 'birds') {
      birds.animate({ translate: ['0 0', '-60px -50px', '-170px -120px', '120px -90px', '0 0'], opacity: [1, 1, 0, 0, 1], offset: [0, 0.2, 0.42, 0.55, 1] },
        { duration: 5200, easing: 'ease-in-out' });
      return;
    }
    if (found === 'star') {
      const star = document.createElement('div');
      star.className = 'falling-star';
      const box = sky.getBoundingClientRect();
      star.style.left = `${event.clientX - box.left}px`;
      star.style.top = `${event.clientY - box.top}px`;
      sky.append(star);
      const angle = 148 + Math.random() * 14;
      star.animate([
        { opacity: 0, transform: `rotate(${angle}deg) translateX(-40px) scaleX(0.1)` },
        { opacity: 1, transform: `rotate(${angle}deg) translateX(60px) scaleX(1)`, offset: 0.35 },
        { opacity: 0, transform: `rotate(${angle}deg) translateX(330px) scaleX(0.5)` }
      ], { duration: 850, easing: 'cubic-bezier(0.3, 0, 0.6, 1)' }).finished.finally(() => star.remove());
      return;
    }
    const box = found[0].getBoundingClientRect();
    const push = event.clientX < box.left + box.width / 2 ? 1 : -1;
    for (const element of found) {
      element.animate({ translate: ['0', `${push * 44}px`, `${push * -9}px`, `${push * 3}px`, '0'] },
        { duration: 1700, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' });
    }
  });
})();
