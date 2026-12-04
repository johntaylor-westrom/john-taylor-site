// Home page: the sideways services strip, gliding scroll, and menu jumps that cross-fade.
// ?p=0.5 parks the strip halfway and ?at=pricing opens at a section (for checking the page).
(function () {
  var root = document.documentElement;
  var svc = document.getElementById('services');
  var track = svc.querySelector('.svc-track');
  var intro = svc.querySelector('.svc-intro');
  var panels = Array.prototype.slice.call(svc.querySelectorAll('.svc-panel'));
  var links = Array.prototype.slice.call(svc.querySelectorAll('.svc-index a'));
  var bar = svc.querySelector('.svc-progress span');
  // Where CSS scroll-driven animation is missing, JS moves the strip instead.
  var cssDriven = window.CSS && CSS.supports('animation-timeline: view()');
  var queued = false;

  function pinned() { return root.classList.contains('pin'); }
  function travel() { return Math.max(0, svc.offsetHeight - innerHeight); }
  function progress() {
    var t = travel();
    return t ? Math.min(1, Math.max(0, -svc.getBoundingClientRect().top / t)) : 0;
  }
  function update() {
    queued = false;
    if (!pinned()) { track.style.translate = ''; bar.style.scale = ''; return; }
    var t = travel(), x = progress() * t, active = 0;
    if (!cssDriven) { track.style.translate = (-x) + 'px 0'; bar.style.scale = (x / (t || 1)) + ' 1'; }
    panels.forEach(function (p, i) { if (p.offsetLeft - x <= innerWidth * 0.5) active = i; });
    links.forEach(function (a, i) {
      if (i === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('pinchange', queue);

  // The index under the strip scrolls the page to the matching panel.
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wheel and keyboard scrolling glide instead of stepping. Touch screens keep their own scrolling.
  var lenis = null;
  if (window.Lenis && !calm && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, anchors: false });
    (function tick(now) { lenis.raf(now); requestAnimationFrame(tick); })(performance.now());
  }
  function glide(top) { if (lenis) lenis.scrollTo(top, { duration: 1.1 }); else scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' }); }
  // A jump lands on the section at once, with a short cross-fade, so the sideways strip never plays in fast-forward.
  function jump(top) {
    function go() { if (lenis) lenis.scrollTo(top, { immediate: true, force: true }); else scrollTo({ top: top, behavior: 'instant' }); update(); }
    if (document.startViewTransition && !calm) { var vt = document.startViewTransition(go); [vt.ready, vt.finished].forEach(function (pr) { pr.catch(function () {}); }); } else go();
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (!pinned()) return;
      e.preventDefault();
      var t = travel(), m = parseFloat(getComputedStyle(intro).paddingLeft) || 0;
      var p = Math.min(1, Math.max(0, (panels[i].offsetLeft - m) / (t || 1)));
      glide(svc.getBoundingClientRect().top + scrollY + p * t);
    });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.closest('.svc-index') || e.defaultPrevented) return;
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    jump(Math.round(el.getBoundingClientRect().top + scrollY));
    history.pushState(null, '', a.getAttribute('href'));
    if (a.classList.contains('skip')) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  });

  // Review helpers: ?p=0.5 parks the strip halfway; ?at=pricing opens at a section.
  var q = new URLSearchParams(location.search);
  if (q.has('p') || q.has('at')) {
    document.fonts.ready.then(function () {
      var top = 0;
      if (q.has('p') && pinned()) top = svc.getBoundingClientRect().top + scrollY + parseFloat(q.get('p')) * travel();
      else if (q.has('at')) { var el = document.getElementById(q.get('at')); if (el) top = el.getBoundingClientRect().top + scrollY; }
      scrollTo({ top: top, behavior: 'instant' });
      update();
    });
  }
  update();
})();
