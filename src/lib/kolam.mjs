// Kolam drawn as a "mirror curve": a line runs diagonally between a set of dots and
// bounces off walls. Walls are only placed in left-right mirrored sets, so a kolam is
// always its own mirror image and can never turn like a pinwheel or swastika.

const square = (n) => Array(n).fill('o'.repeat(n));

export const SHAPES = {
  small: square(3),
  square: square(5),
  diamond: ['...o...', '..ooo..', '.ooooo.', 'ooooooo', '.ooooo.', '..ooo..', '...o...'],
  smallDiamond: ['..o..', '.ooo.', 'ooooo', '.ooo.', '..o..'],
  octagon: ['.ooo.', 'ooooo', 'ooooo', 'ooooo', '.ooo.'],
  hourglass: ['ooooo', '.ooo.', '..o..', '.ooo.', 'ooooo'],
  border: Array(2).fill('o'.repeat(11)),
};

const cache = new Map();

function random(seedText) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function kolam(seedText, rows = SHAPES.square, unit = 20) {
  const id = JSON.stringify([seedText, rows, unit]);
  if (!cache.has(id)) cache.set(id, draw(seedText, rows, unit));
  return cache.get(id);
}

function draw(seedText, rows, unit) {
  const rnd = random(seedText);
  const W = 2 * rows[0].length;
  const H = 2 * rows.length;
  const dot = (x, y) => x > 0 && y > 0 && x < W && y < H && rows[(y - 1) / 2][(x - 1) / 2] === 'o';
  const pair = (x, y) => (x % 2 === 0 ? [dot(x - 1, y), dot(x + 1, y)] : [dot(x, y - 1), dot(x, y + 1)]);

  const points = [];
  for (let x = 0; x <= W; x++)
    for (let y = 0; y <= H; y++) if ((x + y) % 2 === 1 && pair(x, y).some(Boolean)) points.push([x, y]);

  // A wall where the dots end; null inside the figure.
  const edge = (x, y) => (pair(x, y).every(Boolean) ? null : x % 2 === 0 ? 'v' : 'h');

  function loops(mirrors) {
    const seen = new Set();
    const out = [];
    const key = (a, b, c, d) => (a < c || (a === c && b < d) ? `${a},${b},${c},${d}` : `${c},${d},${a},${b}`);
    const inward = (x, y, dx, dy) => {
      const w = edge(x, y);
      return !w || (w === 'v' ? dot(x + dx, y) : dot(x, y + dy));
    };
    for (const [x, y] of points)
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        if (!inward(x, y, sx, sy) || seen.has(key(x, y, x + sx, y + sy))) continue;
        let cx = x, cy = y, dx = sx, dy = sy;
        const path = [];
        while (!seen.has(key(cx, cy, cx + dx, cy + dy))) {
          seen.add(key(cx, cy, cx + dx, cy + dy));
          path.push([cx, cy]);
          cx += dx;
          cy += dy;
          const w = edge(cx, cy) || mirrors.get(`${cx},${cy}`);
          if (w === 'v') dx = -dx;
          if (w === 'h') dy = -dy;
        }
        out.push(path);
      }
    return out;
  }

  const inner = points.filter(([x, y]) => !edge(x, y));
  const squareShape = W === H && rows.every((r, j) => [...r].every((c, i) => c === rows[i][j]));
  const topBottom = rows.every((r, j) => r === rows[rows.length - 1 - j]);

  // Every level includes the left-right mirror; higher levels add more symmetry.
  const mirrored = (x, y, kind, level) => {
    let set = [[x, y, kind]];
    set = set.concat(set.map(([a, b, k]) => [W - a, b, k]));
    if (level > 1 && topBottom) set = set.concat(set.map(([a, b, k]) => [a, H - b, k]));
    if (level > 2 && squareShape) set = set.concat(set.map(([a, b, k]) => [b, a, k === 'v' ? 'h' : 'v']));
    return set;
  };

  let best;
  for (const level of [3, 2, 1]) {
    for (let attempt = 0; attempt < 60; attempt++) {
      let mirrors = new Map();
      let current = loops(mirrors);
      const wanted = Math.floor(inner.length * (0.15 + rnd() * 0.3));
      for (let t = 0; t < 120 && (current.length > 1 || mirrors.size < wanted); t++) {
        const [x, y] = inner[Math.floor(rnd() * inner.length)];
        const next = new Map(mirrors);
        for (const [a, b, k] of mirrored(x, y, rnd() < 0.5 ? 'v' : 'h', level)) next.set(`${a},${b}`, k);
        const tried = loops(next);
        if (tried.length <= current.length) [mirrors, current] = [next, tried];
      }
      if (!best || current.length < best.length) best = current;
      if (current.length === 1) break;
    }
    if (best.length === 1) break;
  }

  const P = (v) => (v * unit + 10).toFixed(1);
  const d = best
    .map((path) => {
      const n = path.length;
      const mid = (a, b) => `${P((a[0] + b[0]) / 2)} ${P((a[1] + b[1]) / 2)}`;
      let s = `M${mid(path[n - 1], path[0])}`;
      for (let i = 0; i < n; i++) s += ` Q${P(path[i][0])} ${P(path[i][1])} ${mid(path[i], path[(i + 1) % n])}`;
      return `${s}Z`;
    })
    .join(' ');

  let dots = '';
  for (let y = 1; y < H; y += 2) for (let x = 1; x < W; x += 2) if (dot(x, y)) dots += `M${P(x)} ${P(y)}h0.01 `;

  return { d, dots, viewBox: `0 0 ${W * unit + 20} ${H * unit + 20}`, width: W * unit + 20, height: H * unit + 20, strokes: best.length };
}
