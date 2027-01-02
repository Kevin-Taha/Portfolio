// Small things to find in the scenery.
(() => {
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

  const style = document.createElement('style');
  style.textContent = `
    /* The canyon scales its groups from a shared point. The fox needs its own. */
    .vista .fox g { transform-origin: 0 0; }
    .fox { stroke-width: 1.9; }
    .fox path { vector-effect: none; }
    .outpost .windows { transition: fill 200ms ease-out; }
    .outpost.lit .windows { fill: #ffd34d; }
    .smoke { display: none; fill: var(--cloud); stroke-width: 0.7; }
    .lit .smoke { display: inline; }
    .smoke circle { transform-box: fill-box; transform-origin: center; }
    .smoke circle:nth-child(2) { transform: translate(3px, -8px); }
    .smoke circle:nth-child(3) { transform: translate(8px, -16px); }
    .falling-star { position: absolute; z-index: -1; width: 150px; height: 2px; margin: -1px 0 0 -150px; border-radius: 2px; pointer-events: none; background: linear-gradient(to right, transparent, var(--sun)); transform-origin: right; opacity: 0; }
    @media (prefers-reduced-motion: no-preference) {
      .smoke circle { animation: puff 3.3s linear infinite backwards; }
      .smoke circle:nth-child(2) { animation-delay: 1.1s; }
      .smoke circle:nth-child(3) { animation-delay: 2.2s; }
      @keyframes puff { from { opacity: 0; transform: scale(0.5); } 20% { opacity: 1; } to { opacity: 0; transform: translate(11px, -24px) scale(1.7); } }
    }`;
  document.head.append(style);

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
    if (!work.open || !event.target.closest('.sky, header')) return null;
    if (inside(outpost, event, 8)) return 'outpost';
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

  const page = document.documentElement;
  document.addEventListener('pointermove', event => {
    const found = find(event);
    page.style.cursor = found && found !== 'star' && found !== 'fox' ? 'pointer' : '';
  });
  document.addEventListener('click', event => {
    const found = find(event);
    if (!found) return;
    event.preventDefault();
    if (found === 'outpost') return outpost.classList.toggle('lit');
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
