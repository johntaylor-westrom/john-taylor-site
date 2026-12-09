// The arrival shot on the home page: a drone glides in over a small town at dusk, the line
// "I keep people in the people business." rises in the sky, the horizon is drawn as a hairline,
// and the town sinks into the green. The hairline lands on the hero's own rule, so the page
// simply appears around it.
//
// The inline script in <head> decides before first paint whether this plays (once per browser
// session, never with a #hash, never for visitors who ask for less motion) and only then loads
// this file. The 3D scene (intro-scene.js and three.js) is imported only here. Without WebGL, on
// a data-saving connection, or when the 3D takes too long to arrive, the same sequence plays
// with type alone.
//
// The handoff uses the page's own motion: site.js and styles.css make every display heading rise
// out of its baseline (.rise-on / .risen). The hero headline is held down while the shot plays
// and rises as it fades, so the statement gives way to the headline in the same place.
//
// ?intro=1 plays it again. ?introAt=0.5 freezes it at that point of the timeline (screenshots).

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const freezeAt = params.has('introAt') ? Math.min(1, Math.max(0, parseFloat(params.get('introAt')) || 0)) : null;
const LINE = 'I keep people in the people business.';

// The whole shot runs half as fast again as the beats below were written for (John, 2026-12-08: he likes
// it but it ran long): about 4 seconds with the 3D, under 3 with type alone.
const SPEED = 1.5;
// Beats, in seconds. The 3D shot gets the drone glide; type-only gets a shorter, quieter run.
const BEATS = {
  scene: { words: 2.2, stagger: 0.07, wordDur: 1.15, rule: 3.1, ruleDur: 1.0, out: 4.55, outDur: 0.6, fade: 5.05, end: 5.85 },
  type: { words: 0.35, stagger: 0.07, wordDur: 1.15, rule: 1.45, ruleDur: 0.95, out: 2.75, outDur: 0.55, fade: 3.3, end: 4.05 },
};

// cubic-bezier easing, solved by bisection (robust for any curve).
function bezier(x1, y1, x2, y2) {
  const at = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 22; i++) { t = (lo + hi) / 2; if (at(t, x1, x2) < x) lo = t; else hi = t; }
    return at(t, y1, y2);
  };
}
const unmask = bezier(0.16, 1, 0.3, 1);   // line rising out of its mask
const settle = bezier(0.65, 0, 0.35, 1);  // fades in and out
const lift = bezier(0.5, 0, 0.75, 0);     // leaving
const clamp01 = (x) => Math.min(1, Math.max(0, x));

const ready = new Promise((resolve) => {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', resolve, { once: true });
  else resolve();
});

start();

async function start() {
  const slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  const small = Math.min(innerWidth, innerHeight) < 600;
  // Start fetching the 3D at once, in parallel with the page.
  const sceneModule = slow ? null : import('./intro-scene.js').catch(() => null);

  await ready;
  // If this arrived after the cover's failsafe already showed the page, do nothing.
  if (freezeAt === null && performance.now() > 2500) { root.classList.remove('intro-on'); return; }
  const hero = document.querySelector('.hero');
  const h1 = hero && hero.querySelector('h1');
  const foot = hero && hero.querySelector('.hero-foot');
  if (!h1 || !foot) { root.classList.remove('intro-on'); return; }
  if (scrollY) scrollTo(0, 0);

  // The overlay. It is decoration: hidden from screen readers, and every key, click, wheel or
  // touch ends it, so focus and reading go straight to the page underneath.
  const el = document.createElement('div');
  el.className = 'intro';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<p class="intro-line">' +
    LINE.split(' ').map((w) => '<span class="w"><span>' + w + '</span></span>').join(' ') +
    '</p><span class="intro-rule"></span><button class="intro-skip" type="button" tabindex="-1">Skip</button>';
  const line = el.querySelector('.intro-line');
  const words = Array.from(el.querySelectorAll('.w > span'));
  const rule = el.querySelector('.intro-rule');
  const skipButton = el.querySelector('.intro-skip');
  document.body.append(el);
  root.classList.remove('intro-on'); // the overlay is the cover now

  let raf = 0, t0 = 0, ending = false, scene = null, beats = BEATS.type, ruleY = 0, held = false;

  const skipEvents = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
  const skip = () => finish(true);
  skipEvents.forEach((type) => addEventListener(type, skip, { capture: true, passive: true }));
  addEventListener('resize', layout);

  // Fonts decide where the hero's headline and rule sit; wait for them, briefly.
  await Promise.race([document.fonts.ready, wait(1200)]);
  if (ending) return;

  // The 3D, if it can play here and arrives in time. Screenshots (?introAt) always wait for it.
  if (sceneModule) {
    const mod = await (freezeAt === null ? Promise.race([sceneModule, wait(1500)]) : sceneModule);
    if (ending) return;
    if (mod && mod.createScene) {
      try {
        const canvas = document.createElement('canvas');
        el.prepend(canvas);
        scene = mod.createScene(canvas, { small, beats: BEATS.scene });
        beats = BEATS.scene;
      } catch (err) {
        el.querySelector('canvas')?.remove();
        scene = null;
      }
    }
  }
  el.classList.toggle('intro-3d', !!scene);
  layout();
  if (scene) scene.warm(); // compile shaders before the clock starts, so the first frames do not stutter

  // Hold the headline down (under the cover, so unseen) until the handoff.
  if (root.classList.contains('rise-on') && h1.classList.contains('risen')) { h1.classList.remove('risen'); held = true; }
  if (freezeAt !== null) { paint(freezeAt * beats.end); return; }
  // Opened in a background tab: hold the first frame until the visitor actually looks.
  paint(0);
  while (document.hidden && !ending) await new Promise((resolve) => document.addEventListener('visibilitychange', resolve, { once: true }));
  if (ending) return;
  t0 = performance.now();
  raf = requestAnimationFrame(tick);

  function tick(now) {
    const t = (now - t0) / 1000 * SPEED;
    paint(t);
    if (t >= beats.end) finish(false);
    else raf = requestAnimationFrame(tick);
  }

  // Line up with the page: the statement sits where the headline sits, the horizon on the rule.
  // The headline is measured by its layout box, since its rise moves it while held down.
  function layout() {
    // Same type as the hero headline, read from it (its size follows the screen width).
    const hs = getComputedStyle(h1);
    Object.assign(line.style, { fontSize: hs.fontSize, lineHeight: hs.lineHeight, letterSpacing: hs.letterSpacing });
    let bottom = h1.offsetHeight - scrollY;
    for (let n = h1; n; n = n.offsetParent) bottom += n.offsetTop;
    ruleY = foot.getBoundingClientRect().top;
    line.style.bottom = Math.max(0, innerHeight - bottom) + 'px';
    rule.style.top = ruleY + 'px';
    if (scene) scene.resize(el.clientWidth, el.clientHeight, ruleY);
    if (freezeAt !== null && t0 === 0 && raf === 0 && beats) paint(freezeAt * beats.end);
  }

  function paint(t) {
    const b = beats;
    words.forEach((w, i) => {
      const p = unmask(clamp01((t - b.words - i * b.stagger) / b.wordDur));
      w.style.transform = 'translate3d(0,' + ((1 - p) * 1.5).toFixed(4) + 'em,0)';
    });
    const out = lift(clamp01((t - b.out) / b.outDur));
    line.style.opacity = String(1 - out);
    line.style.transform = 'translate3d(0,' + (-0.14 * out).toFixed(4) + 'em,0)';
    rule.style.transform = 'scaleX(' + unmask(clamp01((t - b.rule) / b.ruleDur)).toFixed(4) + ')';
    // The rule starts brighter than the page's hairline and settles to exactly its colour (.22).
    rule.style.opacity = (0.7 - 0.48 * settle(clamp01((t - b.out) / 0.8))).toFixed(4);
    skipButton.style.opacity = (1 - settle(clamp01((t - b.out) / 0.4))).toFixed(4);
    const fade = settle(clamp01((t - b.fade) / (b.end - b.fade)));
    el.style.opacity = String(1 - fade);
    el.classList.toggle('intro-leaving', fade > 0);
    if (t >= b.fade + 0.25) release();
    if (scene) scene.frame(t);
  }

  // Once the shot is fading, the headline rises (its own .9s rise) into the space the statement left.
  function release() {
    if (held) h1.classList.add('risen');
    held = false;
  }

  function finish(quick) {
    if (ending) return;
    ending = true;
    cancelAnimationFrame(raf);
    skipEvents.forEach((type) => removeEventListener(type, skip, { capture: true }));
    removeEventListener('resize', layout);
    root.classList.remove('intro-on');
    release();
    if (!quick) return cleanup();
    el.classList.add('intro-leaving', 'intro-skipped');
    el.style.opacity = '0';
    setTimeout(cleanup, 420);
  }

  function cleanup() {
    if (scene) scene.dispose();
    scene = null;
    el.remove();
  }
}

function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
