// Run with "node scripts/bake-cloth.mjs" to regenerate public/veil.bin.
// Position-based dynamics in world units. Bake once so scroll can seek in
// either direction without running an iterative solver on the user's phone.
import { gzipSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";

const nx = 96,
  ny = 72,
  row = nx + 1;
const count = row * (ny + 1);
const pitch = 2.84 / nx;
const floor = -1.09;
// Fit each collider to its own glyph, leaving space for the fabric to dip
// between the ampersand, ascenders and lower-case letters.
const outlines = JSON.parse(
  readFileSync(
    new URL("../app/lib/finaleOutlines.json", import.meta.url),
    "utf8",
  ),
);
const bounds = outlines.map(([path]) => {
  const values = path.flat();
  const xs = values.filter((_, i) => i % 2 === 0);
  const ys = values.filter((_, i) => i % 2 === 1);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
});
const left = bounds[0][0],
  right = bounds.at(-1)[1];
const scale = 2 / (right - left);
const baseline =
  -0.43 -
  ((Math.min(...bounds.map((b) => b[2])) +
    Math.max(...bounds.map((b) => b[3]))) *
    scale) /
    2;
const letters = bounds.map(([x0, x1, y0, y1]) => ({
  minX: (x0 - left) * scale - 1 - 0.003,
  maxX: (x1 - left) * scale - 1 + 0.003,
  minY: baseline + y0 * scale,
  top: baseline + y1 * scale,
}));
const dt = 1 / 144;
const { sin, cos, sqrt, min, max } = Math;
const x = new Float64Array(count),
  y = x.slice(),
  z = x.slice();
const free = x.slice();
const links = [];
function link(i, dx, dy, stiffness) {
  const j = i + dx + dy * row;
  if ((i % row) + dx < 0 || (i % row) + dx > nx || j >= count) return;
  links.push([i, j, Math.hypot(dx, dy) * pitch, stiffness]);
}
for (let i = 0; i < count; i++) {
  const u = (i % row) / nx,
    v = Math.floor(i / row) / ny;
  x[i] = (u - 0.5) * 2.84;
  y[i] = (0.5 - v) * pitch * ny;
  const a = 34 * u + 1.4 * sin(7 * u + 3 * v) + 2.6 * v;
  z[i] =
    0.045 -
    0.106 * y[i] +
    0.013 * sin(a) +
    0.008 * sin(a * 1.76 + v * 5) +
    0.006 * sin(91 * u + v);
  for (const [dx, dy, k] of [
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 0.43],
    [-1, 1, 0.43],
    [2, 0, 0.26],
    [0, 2, 0.26],
  ])
    link(i, dx, dy, k);
}
const px = x.slice(),
  py = y.slice(),
  pz = z.slice();
const clamp = (t) => min(1, max(0, t));

// Contact with the top and the front face of the extruded word, then the floor.
function collide() {
  for (let i = 0; i < count; i++) {
    if (y[i] < floor) {
      y[i] = floor;
      px[i] += 0.15 * (x[i] - px[i]);
      pz[i] += 0.15 * (z[i] - pz[i]);
    }
    if (Math.abs(x[i]) > 1.003 || y[i] < -0.52 || y[i] > -0.34 || z[i] > 0.013)
      continue;
    const letter = letters.find((l) => x[i] >= l.minX && x[i] <= l.maxX);
    if (!letter || y[i] < letter.minY || y[i] > letter.top + 0.014) continue;
    const ledge = letter.top;
    const dx = max(0, z[i]),
      dy = max(0, y[i] - ledge);
    const d = sqrt(dx * dx + dy * dy);
    if (d >= 0.013) continue;
    if (d > 0) {
      z[i] += dx * (0.013 / d - 1);
      y[i] += dy * (0.013 / d - 1);
    } else if (z[i] > y[i] - ledge) z[i] = 0.013;
    else y[i] = ledge + 0.013;
  }
}

// Keep folds from passing through one another as material piles up.
const head = new Int32Array(65536),
  next = new Int32Array(count);
const hash = (a, b, c) => (a * 1597 + b * 313 + c) & 65535;
function separate() {
  head.fill(-1);
  const gap = pitch * 0.73;
  for (let i = 0; i < count; i++) {
    if (y[i] > -0.23) continue;
    const a = Math.floor(x[i] / gap),
      b = Math.floor(y[i] / gap),
      c = Math.floor(z[i] / gap);
    for (let da = -1; da <= 1; da++)
      for (let db = -1; db <= 1; db++)
        for (let dc = -1; dc <= 1; dc++) {
          for (
            let j = head[hash(a + da, b + db, c + dc)];
            j !== -1;
            j = next[j]
          ) {
            if (Math.abs(i - j) <= row + 1) continue;
            const dx = x[i] - x[j],
              dy = y[i] - y[j],
              dz = z[i] - z[j];
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 >= gap * gap || d2 < 1e-12) continue;
            const q = 0.45 * (gap / sqrt(d2) - 1);
            x[i] += dx * q;
            y[i] += dy * q;
            z[i] += dz * q;
            x[j] -= dx * q;
            y[j] -= dy * q;
            z[j] -= dz * q;
          }
        }
    const key = hash(a, b, c);
    next[i] = head[key];
    head[key] = i;
  }
}
function step(t) {
  for (let i = 0; i < count; i++) {
    const u = (i % row) / nx,
      v = Math.floor(i / row) / ny;
    // Unhook the top seam from left to right. A gust pushes the loose edge
    // towards the viewer to carry it over the lip of the letters.
    free[i] = i < row ? clamp((t - 0.18 * u - 0.018 * sin(u * 16)) * 24) : 1;
    const wind =
      sin(17 * u + 7 * v - 4 * t) +
      0.47 * cos(35 * u - 7 * v + 3 * t) +
      0.32 * sin(60 * u + 5 * t);
    const drag = 0.997 - 0.054 * clamp((t - 1.05) * 3);
    const gust = clamp((t - 0.82 - u * 0.23) * 11);
    const air = (1 - v) * (-0.86 + 0.58 * wind) + 1.65 * v + 0.42 * wind;
    const push = air + gust * 11 * max(0, 1 - 6 * v);
    const vx = (x[i] - px[i]) * drag,
      vy = (y[i] - py[i]) * drag,
      vz = (z[i] - pz[i]) * drag;
    px[i] = x[i];
    py[i] = y[i];
    pz[i] = z[i];
    x[i] += free[i] * (vx + dt * dt * (0.24 * wind - 0.48 * x[i]));
    y[i] += free[i] * (vy - dt * dt * 8.6);
    z[i] += free[i] * (vz + dt * dt * push);
  }
  for (let pass = 0; pass < 8; pass++) {
    for (let l = 0; l < links.length; l++) {
      const [i, j, rest, k] = links[pass % 2 ? links.length - l - 1 : l];
      const dx = x[i] - x[j],
        dy = y[i] - y[j],
        dz = z[i] - z[j];
      const d = sqrt(dx * dx + dy * dy + dz * dz);
      const q = (k * (1 - rest / d)) / (free[i] + free[j] || 1);
      x[i] -= free[i] * dx * q;
      y[i] -= free[i] * dy * q;
      z[i] -= free[i] * dz * q;
      x[j] += free[j] * dx * q;
      y[j] += free[j] * dy * q;
      z[j] += free[j] * dz * q;
    }
    if (pass % 4 === 3) separate();
    collide();
  }
}

const frames = 55,
  output = new Int16Array(frames * count * 3);
for (let f = 0; f < frames; f++) {
  if (f > 0) for (let j = 0; j < 4; j++) step(((f - 1) * 4 + j) * dt);
  for (let i = 0; i < count; i++) {
    const offset = (f * count + i) * 3;
    output[offset] = Math.round(x[i] * 12000);
    output[offset + 1] = Math.round(y[i] * 12000);
    output[offset + 2] = Math.round(z[i] * 12000);
  }
}
if (!Number.isFinite(x[0])) throw new Error("Unstable cloth");
// Difference neighbours first, then consecutive poses. Separate high/low
// bytes so near-zero differences take very little space over the network.
for (let i = output.length - 1; i >= 3; i--) output[i] -= output[i - 3];
for (let i = output.length - 1; i >= 3 * count; i--)
  output[i] -= output[i - 3 * count];
const bytes = Buffer.alloc(output.byteLength);
for (let i = 0; i < output.length; i++) {
  bytes[i] = output[i] & 255;
  bytes[i + output.length] = output[i] >> 8;
}
writeFileSync(
  new URL("../public/veil.bin", import.meta.url),
  gzipSync(bytes, { level: 9 }),
);
