(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const artwork = document.querySelector('#section-ornament-art');
  const designs = [...artwork.content.querySelectorAll('svg')];
  const sections = [
    { selector: '.film', drop: 0.7, drift: -0.15 },
    { selector: '.motivation', drop: 0.55, drift: 0.24 },
    { selector: '.intention', drop: 0.08, drift: -0.65 },
    { selector: '.concept', drop: -0.8, drift: 0.18 },
    { selector: '.invitation', drop: 0.6, drift: -0.18 },
  ];
  const positions = [[10, 16], [87, 42], [24, 76], [73, 13], [49, 55], [92, 81]];

  const layers = sections.map(({ selector, drop, drift }, index) => {
    const section = document.querySelector(selector);
    const layer = document.createElement('div');
    layer.className = 'section-ornaments';
    layer.setAttribute('aria-hidden', 'true');

    const pieces = positions.map(([left, top], slot) => {
      const piece = designs[(index + slot + Math.floor(slot / 2)) % designs.length].cloneNode(true);
      const tilt = ((slot * 19 + index * 13) % 52) - 26;
      piece.style.left = `${index % 2 ? 100 - left : left}%`;
      piece.style.top = `${top}%`;
      piece.style.setProperty('--ornament-size', `${32 + (slot * 11 + index * 7) % 29}px`);
      piece.style.setProperty('--ornament-angle', `${tilt}deg`);
      layer.append(piece);
      return { piece, tilt, speed: 0.7 + (slot % 3) * 0.18, spin: slot % 2 ? -1 : 1 };
    });

    section.classList.add('has-section-ornaments');
    section.prepend(layer);
    return { section, pieces, drop, drift };
  });

  let frame = 0;
  function update() {
    frame = 0;
    if (reduce.matches) return;

    const height = window.innerHeight;
    const mobile = compact.matches;
    const bounds = layers.map(({ section }) => section.getBoundingClientRect());
    layers.forEach(({ pieces, drop, drift }, index) => {
      const { top, bottom, height: sectionHeight } = bounds[index];
      if (top >= height || bottom <= 0) return;

      const progress = (height - top) / (height + sectionHeight) - 0.5;
      const travel = Math.min(sectionHeight * 0.42, mobile ? 140 : 260);
      const count = mobile ? 3 : pieces.length;
      for (let slot = 0; slot < count; slot++) {
        const { piece, tilt, speed, spin } = pieces[slot];
        const distance = progress * travel * speed;
        const angle = tilt + progress * (mobile ? 24 : 42) * spin;
        piece.style.transform = `translate3d(${distance * drift}px, ${distance * drop}px, 0) rotate(${angle}deg)`;
      }
    });
  }

  function queue() {
    if (!frame && !reduce.matches) frame = requestAnimationFrame(update);
  }

  let smoothScroll;
  function updateScrollMode() {
    const shouldSmooth = mouse.matches && !reduce.matches && typeof window.Lenis === 'function';
    if (shouldSmooth && !smoothScroll) {
      smoothScroll = new window.Lenis({
        autoRaf: true,
        lerp: 0.15,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        virtualScroll: () => !reduce.matches,
      });
    } else if (!shouldSmooth && smoothScroll) {
      smoothScroll.destroy();
      smoothScroll = undefined;
    }
    queue();
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('pageshow', queue);
  reduce.addEventListener('change', updateScrollMode);
  mouse.addEventListener('change', updateScrollMode);
  updateScrollMode();
})();
