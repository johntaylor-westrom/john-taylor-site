// Home page: the sideways services strip. site.js does the gliding scroll and the same-page jumps.
// ?p=0.5 parks the strip halfway and ?at=pricing opens at a section (for checking the page).
(function () {
  var root = document.documentElement;
  var svc = document.getElementById('services');
  var stage = svc.querySelector('.svc-stage');
  var track = svc.querySelector('.svc-track');
  var intro = svc.querySelector('.svc-intro');
  var panels = Array.prototype.slice.call(svc.querySelectorAll('.svc-panel'));
  var links = Array.prototype.slice.call(svc.querySelectorAll('.svc-index a'));
  var bar = svc.querySelector('.svc-progress span');
  // Where CSS scroll-driven animation is missing, JS moves the strip instead.
  var cssDriven = window.CSS && CSS.supports('animation-timeline: view()');
  var geo = null, active = -1, queued = false;

  function pinned() { return root.classList.contains('pin'); }
  // Layout is read once after each resize, never on every scroll frame.
  function measure() {
    geo = {
      top: svc.getBoundingClientRect().top + scrollY,
      travel: Math.max(0, svc.offsetHeight - stage.offsetHeight),
      lefts: panels.map(function (p) { return p.offsetLeft; }),
      margin: parseFloat(getComputedStyle(intro).paddingLeft) || 0
    };
  }
  function update() {
    queued = false;
    if (!pinned()) { track.style.translate = ''; bar.style.scale = ''; return; }
    if (!geo) measure();
    var t = geo.travel, x = Math.min(t, Math.max(0, scrollY - geo.top)), now = 0;
    if (!cssDriven) { track.style.translate = (-x) + 'px 0'; bar.style.scale = (t ? x / t : 0) + ' 1'; }
    geo.lefts.forEach(function (l, i) { if (l - x <= innerWidth * 0.5) now = i; });
    if (now === active) return;
    active = now;
    links.forEach(function (a, i) { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  function remeasure() { geo = null; queue(); }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('jumped', update);
  addEventListener('pinchange', remeasure);
  new ResizeObserver(remeasure).observe(document.body);

  // The index under the strip glides the page to the matching panel. Tabbing into a panel that is
  // off to the side does the same, so keyboard focus is never out of sight.
  function show(i) {
    if (!geo) measure();
    var p = Math.min(1, Math.max(0, (geo.lefts[i] - geo.margin) / (geo.travel || 1)));
    site.glide(geo.top + p * geo.travel);
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { if (!pinned()) return; e.preventDefault(); show(i); });
  });
  panels.forEach(function (panel, i) {
    panel.addEventListener('focusin', function (e) {
      if (!pinned() || !e.target.matches(':focus-visible')) return;
      var r = e.target.getBoundingClientRect();
      if (r.left < 0 || r.right > innerWidth) show(i);
    });
  });

  // A button that asks about one thing ("Ask about AI setup") starts the message for the visitor.
  document.addEventListener('click', function (e) {
    var ask = e.target.closest && e.target.closest('[data-ask]');
    var box = document.getElementById('msg-text');
    if (ask && box && !box.value.trim()) box.value = 'I am asking about ' + ask.getAttribute('data-ask') + '. ';
  });

  // The message form: sent in the background so the visitor stays on the page.
  var form = document.querySelector('.msg');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button'), note = form.querySelector('.msg-note'), done = document.querySelector('.msg-done');
    btn.disabled = true; btn.textContent = 'Sending';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; form.hidden = true; done.hidden = false; done.focus(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Send message';
        note.textContent = 'That did not send. Try again in a moment, or email ' + note.getAttribute('data-email') + '.'; note.classList.add('msg-bad');
      });
  });

  // A button on another page that asks about one thing arrives as ?ask=...#contact and starts the message too.
  var asked = new URLSearchParams(location.search).get('ask'), msgBox = document.getElementById('msg-text');
  if (asked && msgBox && !msgBox.value.trim()) msgBox.value = 'I am asking about ' + asked + '. ';

  // Review helpers: ?p=0.5 parks the strip halfway; ?at=pricing opens at a section.
  var q = new URLSearchParams(location.search);
  if (q.has('p') || q.has('at')) {
    document.fonts.ready.then(function () {
      var top = 0;
      measure();
      if (q.has('p') && pinned()) top = geo.top + parseFloat(q.get('p')) * geo.travel;
      else if (q.has('at')) { var el = document.getElementById(q.get('at')); if (el) top = el.getBoundingClientRect().top + scrollY; }
      scrollTo({ top: top, behavior: 'instant' });
      update();
    });
  }
  update();
})();
