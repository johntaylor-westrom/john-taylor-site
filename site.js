// Every page: gliding scroll, same-page links that cross-fade, the details sheet, the back-to-top button, and display headings that rise once.
// Loads after vendor/lenis.min.js; home.js uses window.site for the services strip.
(function () {
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mouse wheels and trackpads glide. Touch screens, keys and find-in-page keep the browser's own scrolling.
  var lenis = null;
  if (window.Lenis && !calm && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: true });
    // A scrolling key takes over from a glide still in flight, so the two never fight.
    addEventListener('keydown', function (e) {
      if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) lenis.reset();
    });
  }

  function glide(top) {
    if (lenis) lenis.scrollTo(top, { duration: 1.1 }); else scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' });
  }
  // A jump lands at once behind a short cross-fade, so nothing on the way plays in fast-forward.
  function jump(top) {
    function go() {
      if (lenis) lenis.scrollTo(top, { immediate: true, force: true }); else scrollTo({ top: top, behavior: 'instant' });
      dispatchEvent(new Event('jumped'));
    }
    if (!document.startViewTransition || calm) return go();
    root.classList.add('jumping');
    var vt = document.startViewTransition(go);
    vt.ready.catch(function () {});
    vt.finished.catch(function () {}).then(function () { root.classList.remove('jumping'); });
  }
  window.site = { lenis: lenis, calm: calm, glide: glide, jump: jump };

  // Links to a place on this same page.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.origin !== location.origin || a.pathname !== location.pathname) return;
    var el = a.hash && document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    jump(Math.round(el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)));
    var up = a.classList.contains('to-top');
    history.pushState(null, '', up ? location.pathname + location.search : a.hash);
    // Keyboard focus goes where the page went, so the next Tab carries on from there. The button
    // that leads to the top hides once it is there, so its focus moves to the name in the header.
    // The home page's top bar has no logo (its hero carries it), so focus lands on the first link that shows.
    if (up) Array.from(document.querySelectorAll('.site-head a')).find(function (a) { return getComputedStyle(a).visibility === 'visible' && a.offsetParent; }).focus({ preventScroll: true });
    else { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); }
  });

  // Buttons marked data-open show a <dialog> (the AI setup details). The page behind holds still
  // while it is open; Escape, the Close button, or a click outside the sheet closes it.
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var opener = e.target.closest('[data-open]');
    var sheet = opener ? document.getElementById(opener.getAttribute('data-open')) : e.target.closest('dialog[open]');
    if (!sheet || !sheet.showModal) return;
    if (opener) {
      sheet.showModal();
      sheet.scrollTop = 0;
      if (lenis) lenis.stop(); else root.style.overflow = 'hidden';
    } else if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  });
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('close', function () { if (lenis) lenis.start(); else root.style.overflow = ''; });
  });

  // "Back to top" appears while the visitor scrolls back up, once half a screen is behind, and goes
  // again when they read on down, so it never sits on the text. It is an ordinary same-page link, so
  // it cross-fades to the top like the menu does and none of the scroll effects replay on the way.
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var shown = false, waiting = false, lastY = scrollY, goingUp = false;
    var check = function () {
      waiting = false;
      var y = scrollY;
      if (y < lastY - 4) goingUp = true; else if (y > lastY + 4) goingUp = false;
      if (Math.abs(y - lastY) > 4) lastY = y;
      var now = y > innerHeight * 0.5 && (goingUp || toTop === document.activeElement);
      if (now !== shown) { shown = now; toTop.classList.toggle('show', now); }
    };
    addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(check); } }, { passive: true });
    addEventListener('jumped', check);
    check();
  }

  // Display headings rise once their whole slot is on screen (the hidden state is in styles.css).
  // Headings already above the screen, after a jump, are shown at once.
  if (root.classList.contains('rise-on')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('risen'); io.unobserve(e.target); }
      });
    });
    document.querySelectorAll('.hero h1, .page h1, .h2, .svc-name').forEach(function (h) { io.observe(h); });
  }
})();
