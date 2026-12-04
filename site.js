// The only script on the site: lets the glow follow the pointer. Everything works without it.
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const hero = document.querySelector('.hero, .page-head');
  addEventListener('pointermove', (e) => {
    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
    const p = e.target.closest ? e.target.closest('.panel') : null;
    if (p) {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--x', `${e.clientX - r.left}px`);
      p.style.setProperty('--y', `${e.clientY - r.top}px`);
    }
  }, { passive: true });
})();
