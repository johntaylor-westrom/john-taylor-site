// The 3D half of the arrival shot (intro.js runs the timeline and the type).
// A small-town Main Street at dusk, drawn as cream line-work on the page's green: storefronts with
// lit windows, parked cars, houses and trees on the streets behind, a church and a water tower.
// A drone glides in high over the rooftops, descends, tilts up to the horizon and settles with the
// horizon exactly on the hero's rule; at the end it rises and the town sinks into the green.
// Surfaces, lines and trees are one mesh each: three draw calls.
import * as THREE from './vendor/three.module.min.js';

// The page's colours, used as they are (no colour management, so they match the CSS exactly).
const COL = {
  sky: 0x0F4A3A, ground: 0x0B3A2D, street: 0x0D4033, line: 0xF6EEDB, lit: 0xEEDD8E,
  wallDark: 0x0C3B2E, wallLit: 0x185C49, roof: 0x114535, roofLit: 0x175744, roofDark: 0x0D3C2F,
  window: 0x0A3127, awning: 0x0D3F32, tree: 0x0E4233, car: 0x10473A,
};
const NEVER = 1e6;                       // a surface that never lights up
const LIGHT = [-0.8, 0.6];               // low dusk light from the left and behind the camera (x, z)

// The drone's move. Main Street runs away from the camera along -z.
const MOVE = {
  from: { x: -26, y: 118, z: 150, pitch: -60, yaw: 16 },
  to: { x: -3, y: 25, z: -34, pitch: 0, yaw: 7 },
  fly: 3.45,   // seconds until it settles into a hover
  drift: 1.2,  // metres per second it keeps creeping forward, as a drone in a hover does
  rise: 9,     // metres it climbs as it leaves
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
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
const tiltEase = bezier(0.4, 0, 0.2, 1);
const sinkEase = bezier(0.3, 0, 0.25, 1);
const fogIn = bezier(0.2, 0.6, 0.3, 1);
const fogOut = bezier(0.33, 0, 0.6, 1);
const riseEase = bezier(0.5, 0, 0.6, 1);

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- the town

function buildTown(density) {
  const rand = mulberry32(11);
  const pick = (a, b) => a + (b - a) * rand();
  const fill = { p: [], c: [], o: [] };
  const line = { a: [], b: [], k: [] };
  const trees = { p: [], r: [] };
  const c = new THREE.Color(), c2 = new THREE.Color();

  function tri(p, q, r, col, on = NEVER) {
    fill.p.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
    for (let i = 0; i < 3; i++) { fill.c.push(col.r, col.g, col.b); fill.o.push(on); }
  }
  function quad(p, q, r, s, col, on) { tri(p, q, r, col, on); tri(p, r, s, col, on); }
  function seg(p, q, k = 1) { line.a.push(p[0], p[1], p[2]); line.b.push(q[0], q[1], q[2]); line.k.push(k); }
  function tree(x, z, r, h) { trees.p.push(x, h, z); trees.r.push(r); seg([x, 0, z], [x, h - r * 0.6, z], 0.5); }
  const lit = (nx, nz) => clamp01(nx * LIGHT[0] + nz * LIGHT[1]);
  const wall = (nx, nz) => c.setHex(COL.wallDark).lerp(c2.setHex(COL.wallLit), lit(nx, nz));
  const hex = (h) => c.setHex(h);
  const flat = (x0, x1, z0, z1, y, col) => quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col);
  // When a window lights: some are on from the start, some come on while the drone arrives.
  const windowOn = (pOn, pLater) => { const r = rand(); return r < pOn ? -5 : r < pOn + pLater ? pick(0.3, 3.0) : NEVER; };

  function box(x0, x1, z0, z1, h, k = 1, roofCol = hex(COL.roof)) {
    const roof = roofCol.clone();
    quad([x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], wall(0, 1));
    quad([x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0], wall(0, -1));
    quad([x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0], wall(-1, 0));
    quad([x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1], wall(1, 0));
    flat(x0, x1, z0, z1, h, roof);
    const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (let i = 0; i < 4; i++) {
      const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4];
      if (k > 0.5) seg([ax, 0, az], [ax, h, az], k);
      seg([ax, h, az], [bx, h, bz], k);
    }
  }

  // A storefront on Main Street. side -1 is the left row, +1 the right; its face looks at the street.
  function storefront(side, za, zb, depth, floors) {
    const xf = side * 11, xb = side * (11 + depth), x0 = Math.min(xf, xb), x1 = Math.max(xf, xb);
    const h = floors === 1 ? pick(5.2, 6.4) : floors === 2 ? pick(8.4, 9.8) : pick(11.6, 12.8);
    const tone = c2.setHex(COL.roof).lerp(c.setHex(rand() < 0.5 ? COL.roofDark : COL.roofLit), pick(0, 0.7)).clone();
    box(x0, x1, za, zb, h, 0.9, tone);
    // Parapet: the roof's inner edge, and now and then a unit on the roof.
    const i = 0.45;
    seg([x0 + i, h, za + i], [x1 - i, h, za + i], 0.35); seg([x0 + i, h, zb - i], [x1 - i, h, zb - i], 0.35);
    seg([x0 + i, h, za + i], [x0 + i, h, zb - i], 0.35); seg([x1 - i, h, za + i], [x1 - i, h, zb - i], 0.35);
    if (rand() < 0.45) {
      const ux = lerp(x0, x1, pick(0.3, 0.7)), uz = lerp(za, zb, pick(0.3, 0.7)), s = pick(1.2, 2);
      const y0 = h, y1 = h + pick(0.9, 1.5);
      quad([ux - s, y0, uz + s], [ux + s, y0, uz + s], [ux + s, y1, uz + s], [ux - s, y1, uz + s], wall(0, 1));
      quad([ux - s, y0, uz - s], [ux - s, y0, uz + s], [ux - s, y1, uz + s], [ux - s, y1, uz - s], wall(-1, 0));
      quad([ux + s, y0, uz + s], [ux + s, y0, uz - s], [ux + s, y1, uz - s], [ux + s, y1, uz + s], wall(1, 0));
      flat(ux - s, ux + s, uz - s, uz + s, y1, hex(COL.roofLit));
      for (const [ax, az, bx, bz] of [[-s, -s, s, -s], [s, -s, s, s], [s, s, -s, s], [-s, s, -s, -s]]) seg([ux + ax, y1, uz + az], [ux + bx, y1, uz + bz], 0.5);
    }
    const out = -side * 0.07;                      // just proud of the wall
    const F = (z, y) => [xf + out, y, z];
    seg(F(za, h - 0.8), F(zb, h - 0.8), 0.6);      // cornice
    // The shop window, lit when the shop is open.
    quad(F(za + 0.9, 0.5), F(zb - 0.9, 0.5), F(zb - 0.9, 3.0), F(za + 0.9, 3.0), hex(COL.window), windowOn(0.4, 0.4));
    seg(F(za + 0.9, 3.0), F(zb - 0.9, 3.0), 0.55);
    if (rand() < 0.5) {                            // an awning over it
      const o = -side * 1.7;
      const a = F(za + 0.4, 3.6), b = F(zb - 0.4, 3.6), p = [xf + o, 2.9, zb - 0.4], q = [xf + o, 2.9, za + 0.4];
      quad(a, b, p, q, hex(COL.awning));
      seg(p, q, 0.8); seg(a, q, 0.6); seg(b, p, 0.6);
    }
    for (let f = 1; f < floors; f++) {             // upper windows
      const y = 3.9 + (f - 1) * 3.4 + 0.85;
      for (let z = za + 1.4; z + 1.1 < zb - 0.6; z += 2.5) {
        quad(F(z, y), F(z + 1.1, y), F(z + 1.1, y + 1.6), F(z, y + 1.6), hex(COL.window), windowOn(0.1, 0.22));
      }
    }
  }

  // A parked car: a low body, outlined only along its top, and a lighter roof.
  function car(x, z) {
    box(x - 0.9, x + 0.9, z - 2.2, z + 2.2, 1.0, 0.35, hex(COL.car));
    flat(x - 0.75, x + 0.75, z - 1.1, z + 0.9, 1.35, hex(COL.roofLit));
  }

  // A house with a pitched roof. alongZ: the ridge runs along z (else along x).
  function house(cx, cz, half, len, hw, hr, alongZ) {
    const W = alongZ ? (v, y, u) => [cx + v, y, cz + u] : (v, y, u) => [cx + u, y, cz + v];
    const N = alongZ ? (nv, nu) => [nv, nu] : (nv, nu) => [nu, nv];       // local normal to world (x, z)
    const top = hw + hr, a = half, l = len;
    const wallN = (nv, nu) => { const [x, z] = N(nv, nu); return wall(x, z); };
    quad(W(-a, 0, -l), W(-a, 0, l), W(-a, hw, l), W(-a, hw, -l), wallN(-1, 0));
    quad(W(a, 0, l), W(a, 0, -l), W(a, hw, -l), W(a, hw, l), wallN(1, 0));
    for (const s of [-1, 1]) {
      const col = wallN(0, s).clone();
      quad(W(-a, 0, s * l), W(a, 0, s * l), W(a, hw, s * l), W(-a, hw, s * l), col);
      tri(W(-a, hw, s * l), W(a, hw, s * l), W(0, top, s * l), col);
    }
    const eave = 0.5;                              // the roof overhangs a little
    for (const s of [-1, 1]) {                     // the two roof planes, shaded by which way they face
      const [x, z] = N(s, 0);
      const roof = c.setHex(COL.roofDark).lerp(c2.setHex(COL.roofLit), lit(x, z) * 0.9 + 0.1);
      const ye = hw - eave * hr / a;
      quad(W(s * (a + eave), ye, -l - eave), W(s * (a + eave), ye, l + eave), W(0, top, l + eave), W(0, top, -l - eave), roof);
      seg(W(s * (a + eave), ye, -l - eave), W(s * (a + eave), ye, l + eave), 0.85);
      for (const u of [-l - eave, l + eave]) seg(W(s * (a + eave), ye, u), W(0, top, u), 0.85);
    }
    seg(W(0, top, -l - eave), W(0, top, l + eave), 0.85);
    for (const [v, u] of [[-a, -l], [a, -l], [a, l], [-a, l]]) seg(W(v, 0, u), W(v, hw - 0.2, u), 0.6);
    for (const s of [-1, 1]) {                     // two small windows on each long side
      for (const u of [-l * 0.45, l * 0.45]) {
        const o = s * (a + 0.06);
        quad(W(o, 1.1, u - 0.6), W(o, 1.1, u + 0.6), W(o, 2.4, u + 0.6), W(o, 2.4, u - 0.6), hex(COL.window), windowOn(0.08, 0.16));
      }
    }
  }

  function church(cx, cz) {
    house(cx, cz, 6, 11, 7, 5, true);              // the nave, its gable to the street
    const t = 2.6, z = cz + 11 + t, h = 13;
    box(cx - t, cx + t, z - t, z + t, h, 0.9);
    const apex = [cx, h + 6.5, z];
    const q = [[cx - t, z - t], [cx + t, z - t], [cx + t, z + t], [cx - t, z + t]];
    for (let i = 0; i < 4; i++) {
      const [ax, az] = q[i], [bx, bz] = q[(i + 1) % 4];
      const mx = (ax + bx) / 2 - cx, mz = (az + bz) / 2 - z;
      tri([ax, h, az], [bx, h, bz], apex, c.setHex(COL.roofDark).lerp(c2.setHex(COL.roofLit), lit(Math.sign(mx), Math.sign(mz))));
      seg([ax, h, az], apex, 0.9);
    }
    quad([cx - 0.7, h - 4.5, z + t + 0.06], [cx + 0.7, h - 4.5, z + t + 0.06], [cx + 0.7, h - 2, z + t + 0.06], [cx - 0.7, h - 2, z + t + 0.06], hex(COL.window), -5);
  }

  function waterTower(cx, cz) {
    const r = 5, y0 = 12.5, y1 = 17.5, apex = 20, n = 28;
    const ring = (y, rad) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rad, y, cz + Math.sin(i / n * Math.PI * 2) * rad]);
    const bot = ring(y0, r), topR = ring(y1, r);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ang = (i + 0.5) / n * Math.PI * 2;
      quad(bot[i], bot[j], topR[j], topR[i], wall(Math.cos(ang), Math.sin(ang)));
      const conCol = c.setHex(COL.roofDark).lerp(c2.setHex(COL.roofLit), lit(Math.cos(ang), Math.sin(ang)));
      tri(topR[i], topR[j], [cx, apex, cz], conCol);
      tri(bot[i], bot[j], [cx, y0 - 1, cz], hex(COL.wallDark));
      seg(bot[i], bot[j], 0.9); seg(topR[i], topR[j], 0.9);
    }
    // The tank's outline as seen from where the drone arrives.
    const vx = cx - MOVE.to.x, vz = cz - MOVE.to.z, vl = Math.hypot(vx, vz);
    for (const s of [-1, 1]) {
      const px = cx + (-vz / vl) * r * s, pz = cz + (vx / vl) * r * s;
      seg([px, y0, pz], [px, y1, pz], 0.9);
      seg([px, y1, pz], [cx, apex, cz], 0.9);
    }
    const legs = [0, 1, 2, 3].map((i) => (i + 0.5) / 4 * Math.PI * 2);
    const at = (ang, y) => { const rr = lerp(5.2, 3.4, y / y0); return [cx + Math.cos(ang) * rr, y, cz + Math.sin(ang) * rr]; };
    legs.forEach((ang, i) => {
      const nxt = legs[(i + 1) % 4];
      seg(at(ang, 0), at(ang, y0 - 0.5), 0.85);
      seg(at(ang, 0.5), at(nxt, 6), 0.4); seg(at(nxt, 0.5), at(ang, 6), 0.4);
      seg(at(ang, 6), at(nxt, 11.8), 0.4); seg(at(nxt, 6), at(ang, 11.8), 0.4);
    });
  }

  // Main Street: blocks between cross streets, storefronts shoulder to shoulder, cars at the kerb.
  const crossings = [];
  for (let k = 0; k <= 10; k++) crossings.push(110 - 92 * k);
  const zMin = crossings[crossings.length - 1];
  flat(-8.5, 8.5, zMin - 200, 400, 0.05, hex(COL.street));
  for (const zc of crossings) flat(-1400, 1400, zc - 8, zc + 8, 0.04, hex(COL.street));
  for (let k = 0; k < crossings.length - 1; k++) {
    const near = crossings[k] - 8, far = crossings[k + 1] + 8;
    for (const side of [-1, 1]) {
      let z = near;
      while (z - 5 > far) {
        const w = Math.min(z - far, pick(6.5, 13.5));
        if (w < 5) break;
        const r = rand();
        storefront(side, z - w, z, pick(15, 26), r < 0.35 ? 1 : r < 0.86 ? 2 : 3);
        z -= w + (rand() < 0.12 ? pick(1.5, 3) : 0);
      }
      for (let zz = near - 4; zz > far + 4; zz -= 6.2) if (rand() < 0.5) car(side * 6.9, zz);
      for (let zz = near - 10; zz > far + 6; zz -= pick(20, 34)) if (rand() < 0.5) tree(side * 9.6, zz, pick(2.2, 2.9), pick(5.2, 6.2));
    }
  }

  // Power poles down one side of Main Street.
  {
    const x = 9.3;
    let prev = null;
    for (let z = 118; z > zMin; z -= 46) {
      seg([x, 0, z], [x, 10.4, z], 0.6);
      seg([x - 1.3, 9.8, z], [x + 1.3, 9.8, z], 0.6);
      if (prev !== null) {
        for (const dx of [-1.2, 1.2]) {
          let last = [x + dx, 9.8, prev];
          for (let i = 1; i <= 8; i++) {
            const s = i / 8, p = [x + dx, 9.8 - 1.1 * 4 * s * (1 - s), lerp(prev, z, s)];
            seg(last, p, 0.32); last = p;
          }
        }
      }
      prev = z;
    }
  }

  waterTower(40, -196);
  church(-62, -160);

  // Houses on the streets behind, with trees, thinning out into the distance.
  const xs = [];
  for (let i = 0, x = 50; x < 1150; i++) {
    xs.push(x);
    if (i % 3 === 2) {                             // a street every third lot
      for (const s of [-1, 1]) flat(s * (x + 10.5) - 6, s * (x + 10.5) + 6, -1100, 400, 0.04, hex(COL.street));
      x += 33;
    } else x += 20;
  }
  for (let z = 118; z > -1050; z -= 21) {
    if (crossings.some((zc) => Math.abs(z - zc) < 13)) continue;
    const reach = 80 + 1.0 * Math.max(0, 80 - z);
    for (const side of [-1, 1]) {
      for (const x0 of xs) {
        if (x0 > reach) break;
        if (side === -1 && Math.abs(x0 - 62) < 14 && Math.abs(z + 160) < 26) continue; // the church
        const far = -z > 420;
        const x = side * x0 + pick(-1.6, 1.6), zz = z + pick(-1.6, 1.6);
        if (rand() < density * (far ? 0.5 : 0.8)) {
          const two = rand() < 0.18;
          house(x, zz, pick(4, 5.6), pick(5, 7.5), two ? pick(5.6, 6.4) : pick(3, 4.2), pick(1.8, 2.9), rand() < 0.5);
        }
        const n = far ? (rand() < 0.25 * density ? 1 : 0) : Math.floor(rand() * 2.8 * density);
        for (let i = 0; i < n; i++) {
          const r = pick(2.4, 4.2);
          tree(x + side * pick(5.5, 8.5) * (rand() < 0.5 ? -1 : 1), zz + pick(-9, 9), r, r + pick(2.5, 4.5));
        }
      }
    }
  }

  // The ground, under everything.
  quad([-4000, 0, 600], [4000, 0, 600], [4000, 0, -4000], [-4000, 0, -4000], hex(COL.ground));
  return { fill, line, trees };
}

// ---------------------------------------------------------------- shaders

const fogChunk = /* glsl */`
  uniform float uNear, uFar;
  float fogOf(float d) { return smoothstep(uNear, uFar, d); }
`;

const fillShader = {
  vertex: /* glsl */`
    attribute vec3 aCol;
    attribute float aOn;
    uniform float uTime;
    varying vec3 vCol;
    varying float vLit, vDepth;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      vDepth = -mv.z;
      vCol = aCol;
      vLit = smoothstep(aOn, aOn + 0.5, uTime);
    }`,
  fragment: /* glsl */`
    uniform vec3 uSky, uLit;
    ${fogChunk}
    varying vec3 vCol;
    varying float vLit, vDepth;
    void main() {
      vec3 col = mix(vCol, uLit, vLit);
      gl_FragColor = vec4(mix(col, uSky, fogOf(vDepth)), 1.0);
    }`,
};

// Lines as screen-space ribbons, so they keep an even hairline weight (WebGL lines are always 1
// device pixel) and can be smoothed at the edges. Segments crossing the near plane are trimmed.
const lineShader = {
  vertex: /* glsl */`
    attribute vec3 aA, aB;
    attribute float aK;
    uniform vec2 uRes;
    uniform float uWidth, uCamNear;
    varying float vK, vEdge, vDepth, vW;
    void main() {
      vec4 a = modelViewMatrix * vec4(aA, 1.0);
      vec4 b = modelViewMatrix * vec4(aB, 1.0);
      float zn = -uCamNear * 1.01;
      if (a.z > zn && b.z > zn) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }
      if (a.z > zn) a = mix(a, b, (a.z - zn) / (a.z - b.z));
      else if (b.z > zn) b = mix(b, a, (b.z - zn) / (b.z - a.z));
      vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
      vec2 sa = ca.xy / ca.w * uRes * 0.5, sb = cb.xy / cb.w * uRes * 0.5;
      vec2 d = sb - sa;
      float len = length(d);
      d = len > 1e-4 ? d / len : vec2(1.0, 0.0);
      vec2 n = vec2(-d.y, d.x);
      float near = min(-a.z, -b.z);
      float w = uWidth * mix(1.5, 1.0, smoothstep(15.0, 90.0, near));
      float hw = w * 0.5 + 1.0;
      bool tail = position.x > 0.5;
      vec4 c = tail ? cb : ca;
      vec2 off = n * position.y * hw + d * (tail ? 1.0 : -1.0) * w * 0.5;
      c.xy += off / (uRes * 0.5) * c.w;
      gl_Position = c;
      vEdge = position.y * hw;
      vW = w;
      vK = aK;
      vDepth = tail ? -b.z : -a.z;
    }`,
  fragment: /* glsl */`
    uniform vec3 uInk;
    uniform float uOpacity;
    ${fogChunk}
    varying float vK, vEdge, vDepth, vW;
    void main() {
      float cover = clamp(vW * 0.5 + 0.5 - abs(vEdge), 0.0, 1.0);
      float f = fogOf(vDepth);
      float a = cover * vK * uOpacity * (1.0 - f) * (1.0 - f);
      if (a < 0.004) discard;
      gl_FragColor = vec4(uInk, a);
    }`,
};

// Trees the way an architect draws them: a round crown facing the viewer, a thin outline.
const treeShader = {
  vertex: /* glsl */`
    attribute vec3 aP;
    attribute float aR;
    varying vec2 vUv;
    varying float vDepth;
    void main() {
      vec4 mv = modelViewMatrix * vec4(aP, 1.0);
      mv.xy += position.xy * aR;
      gl_Position = projectionMatrix * mv;
      vUv = position.xy;
      vDepth = -mv.z;
    }`,
  fragment: /* glsl */`
    uniform vec3 uSky, uFill, uInk;
    uniform float uWidth, uOpacity;
    ${fogChunk}
    varying vec2 vUv;
    varying float vDepth;
    void main() {
      float d = length(vUv);
      float px = fwidth(d);
      float inside = 1.0 - smoothstep(1.0 - px, 1.0, d);
      if (inside < 0.01) discard;
      float ring = smoothstep(1.0 - (uWidth + 1.0) * px, 1.0 - uWidth * px, d);
      float f = fogOf(vDepth);
      vec3 col = mix(uFill, uInk, ring * 0.8 * uOpacity * (1.0 - f) * (1.0 - f));
      gl_FragColor = vec4(mix(col, uSky, f), inside);
    }`,
};

// ---------------------------------------------------------------- the scene

export function createScene(canvas, { small, beats }) {
  THREE.ColorManagement.enabled = false;
  // Lines and tree crowns smooth their own edges, so multisampling is only worth it on 1x screens.
  // The context is asked for here, not by three.js, so a browser without WebGL 2 fails quietly
  // (three.js would log errors) and intro.js plays the type-only version instead.
  const attrs = { antialias: !small && devicePixelRatio < 2, alpha: false, stencil: false, depth: true, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', attrs);
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...attrs });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(COL.sky, 1);
  const dprCap = small ? 1.5 : 2;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 3000);
  camera.rotation.order = 'YXZ';

  const { fill, line, trees } = buildTown(small ? 0.7 : 1);
  const fog = { uNear: { value: 0 }, uFar: { value: 40 } };
  const sky = { value: new THREE.Color(COL.sky) };
  const width = { value: 1 };
  const inkOpacity = { value: 1 };

  const fillGeo = new THREE.BufferGeometry();
  fillGeo.setAttribute('position', new THREE.Float32BufferAttribute(fill.p, 3));
  fillGeo.setAttribute('aCol', new THREE.Float32BufferAttribute(fill.c, 3));
  fillGeo.setAttribute('aOn', new THREE.Float32BufferAttribute(fill.o, 1));
  const fillMat = new THREE.ShaderMaterial({
    vertexShader: fillShader.vertex, fragmentShader: fillShader.fragment, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    uniforms: { ...fog, uTime: { value: 0 }, uSky: sky, uLit: { value: new THREE.Color(COL.lit) } },
  });

  const lineGeo = new THREE.InstancedBufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3));
  lineGeo.setIndex([0, 2, 1, 2, 3, 1]);
  lineGeo.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(line.a), 3));
  lineGeo.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(line.b), 3));
  lineGeo.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(line.k), 1));
  lineGeo.instanceCount = line.k.length;
  const lineMat = new THREE.ShaderMaterial({
    vertexShader: lineShader.vertex, fragmentShader: lineShader.fragment,
    transparent: true, depthWrite: false,
    uniforms: { ...fog, uRes: { value: new THREE.Vector2(1, 1) }, uWidth: width, uCamNear: { value: camera.near },
      uInk: { value: new THREE.Color(COL.line) }, uOpacity: inkOpacity },
  });

  const treeGeo = new THREE.InstancedBufferGeometry();
  treeGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  treeGeo.setIndex([0, 1, 2, 0, 2, 3]);
  treeGeo.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(trees.p), 3));
  treeGeo.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(trees.r), 1));
  treeGeo.instanceCount = trees.r.length;
  const treeMat = new THREE.ShaderMaterial({
    vertexShader: treeShader.vertex, fragmentShader: treeShader.fragment, transparent: true,
    uniforms: { ...fog, uSky: sky, uFill: { value: new THREE.Color(COL.tree) }, uInk: { value: new THREE.Color(COL.line) }, uWidth: width, uOpacity: inkOpacity },
  });

  // Drawn in this order: surfaces, then tree crowns, then lines over both. Blending keeps the
  // canvas fully opaque, so nothing of the page shows through soft edges.
  const meshes = [new THREE.Mesh(fillGeo, fillMat), new THREE.Mesh(treeGeo, treeMat), new THREE.Mesh(lineGeo, lineMat)];
  meshes.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = i; scene.add(m); });

  let shiftTo = 0;      // how far the lens is shifted at the end, so the horizon sits on the rule
  let tall = 0;         // 0 on a wide screen, 1 on a phone held upright
  const buf = new THREE.Vector2();

  function resize(w, h, ruleY) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(buf);
    lineMat.uniforms.uRes.value.copy(buf);
    width.value = 1.1 * renderer.getPixelRatio();
    camera.aspect = w / h;
    // Keep at least a 36 degree view across, so a tall phone screen does not become a keyhole.
    camera.fov = Math.max(42, 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(18)) / camera.aspect) * 180 / Math.PI);
    shiftTo = Math.min(0.75, Math.max(-0.2, 2 * ruleY / h - 1));
    tall = clamp01((1.15 - camera.aspect) / 0.6);
  }

  function frame(t) {
    // A wide screen ends looking a little across the street; an upright phone ends square on to
    // it, a little higher, so both rows of shops frame the view.
    // Its taller view also starts nearer the shops, so the opening frame is all town.
    const u = clamp01(t / MOVE.fly), A = { ...MOVE.from }, B = { ...MOVE.to };
    A.x = lerp(A.x, -12, tall); A.yaw = lerp(A.yaw, 8, tall); A.z = lerp(A.z, 112, tall);
    B.x = lerp(B.x, 0, tall); B.yaw = lerp(B.yaw, 0, tall); B.y = lerp(B.y, 34, tall);
    const glide = 1 - Math.pow(1 - u, 2.4);           // already flying when the shot starts
    const sink = sinkEase(u);
    const tilt = tiltEase(clamp01((t - 0.05) / (MOVE.fly - 0.05)));
    const rise = riseEase(clamp01((t - beats.out + 0.45) / 1.6));
    camera.position.set(lerp(A.x, B.x, glide), lerp(A.y, B.y, sink) + MOVE.rise * rise, lerp(A.z, B.z, glide) - MOVE.drift * t);
    camera.rotation.set(THREE.MathUtils.degToRad(lerp(A.pitch, B.pitch, tilt)), THREE.MathUtils.degToRad(lerp(A.yaw, B.yaw, glide)), 0);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    // Shift the lens (not the camera) so the horizon lands on the page's rule with verticals upright.
    camera.projectionMatrix.elements[9] = shiftTo * tilt;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    // The town comes out of the green, and at the end sinks back into it, far things first.
    const into = fogIn(clamp01(t / 1.6));
    const gone = fogOut(clamp01((t - beats.out + 0.35) / 0.95));
    fog.uNear.value = lerp(lerp(0, 90, into), 0, gone);
    fog.uFar.value = Math.max(fog.uNear.value + 1, lerp(lerp(60, 950, into), 4, gone));
    inkOpacity.value = 1 - gone;
    fillMat.uniforms.uTime.value = t;
    renderer.render(scene, camera);
  }

  function warm() { renderer.compile(scene, camera); frame(0); }

  function dispose() {
    meshes.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
    renderer.dispose();
    renderer.getContext().getExtension('WEBGL_lose_context')?.loseContext();
  }

  return { resize, frame, warm, dispose };
}
