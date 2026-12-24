'use strict';
const Boards = (() => {
  function shuffle(values, seed) {
    for (let i = values.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let j = seed % (i + 1);
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  function deck(w, seed) {
    let cards = shuffle(range(18), seed).slice(0, (w * w) / 2);
    return shuffle([...cards, ...cards], seed + 17);
  }
  function field(l, i) {
    const x = i % l.w,
      y = Math.floor(i / l.w),
      out = [i];
    for (let [dx, dy] of l.prisms.includes(i)
      ? [
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ]
      : [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ]) {
      let a = x + dx,
        b = y + dy;
      if (a >= 0 && a < l.w && b >= 0 && b < l.w) out.push(a + b * l.w);
    }
    if (l.twins.includes(i)) out.push(l.twins.find((k) => k !== i));
    return out;
  }
  function toggle(l, i) {
    for (let k of field(l, i)) l.lit[k] = !l.lit[k];
  }
  // Solve the current position over GF(2); free columns form a basis for alternate solutions.
  function solve(l) {
    const n = l.lit.length,
      rows = l.lit.map((v) => [...range(n).fill(0), +!v]);
    for (let j = 0; j < n; j++) for (let i of field(l, j)) rows[i][j] ^= 1;
    const pivots = [],
      free = [];
    for (let j = 0; j < n; j++) {
      let p = pivots.length,
        r = rows.findIndex((a, i) => i >= p && a[j]);
      if (r < 0) {
        free.push(j);
        continue;
      }
      pivots.push(j);
      [rows[p], rows[r]] = [rows[r], rows[p]];
      for (let i = 0; i < n; i++)
        if (i !== p && rows[i][j]) for (let k = j; k <= n; k++) rows[i][k] ^= rows[p][k];
    }
    let best = null;
    for (let mask = 0; mask < 2 ** free.length; mask++) {
      let ans = free.filter((_, i) => (mask >> i) & 1),
        set = ans.slice();
      pivots.forEach((j, i) => {
        if (set.reduce((a, k) => a ^ rows[i][k], rows[i][n])) ans.push(j);
      });
      if (!best || ans.length < best.length) best = ans;
    }
    return best;
  }
  function lamps(level) {
    let chapter = Math.floor(level / 8),
      w = chapter + 4,
      n = w * w,
      seed = 9571 * (level + 1),
      cells = shuffle(range(n), seed),
      l = {
        w,
        lit: range(n).fill(true),
        prisms: chapter ? cells.slice(0, chapter + 2) : [],
        twins: chapter === 2 ? [0, n - 1] : [],
        moves: [],
      };
    for (let k of shuffle(range(n), seed + 71).slice(0, 3 + chapter * 3 + (level % 8))) toggle(l, k);
    if (l.lit.every(Boolean)) toggle(l, 0);
    l.par = solve(l).length;
    l.limit = l.par + 4;
    return l;
  }
  const distance = (a, b, w) =>
    Math.abs((a % w) - (b % w)) + Math.abs(Math.floor(a / w) - Math.floor(b / w));
  function route(level) {
    const chapter = Math.floor(level / 8),
      w = 4 + chapter,
      n = w * w;
    let seed = (level + 1) * 15789;
    // A backbite rotates an endpoint onto a neighboring square without breaking the path.
    let path = range(n).map((i) => (Math.floor(i / w) % 2 ? i + w - 1 - 2 * (i % w) : i));
    for (let j = 0; j < 100; j++) {
      let a = path.at(-1),
        choices = path.map((v, i) => (distance(a, v, w) === 1 ? i : -1)).filter((i) => i >= 0 && i < n - 2);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      if (choices.length) {
        let i = choices[seed % choices.length] + 1;
        path = path.slice(0, i).concat(path.slice(i).reverse());
      }
      if (seed % 3 === 0) path.reverse();
    }
    path = path.slice(1, n - (3 - (level % 4)));
    let warp = [],
      arrows = {};
    if (chapter === 2) {
      let cut = Math.floor(path.length / 2);
      while (distance(path[cut - 1], path.at(-1), w) === 1) cut--;
      path = path.slice(0, cut).concat(path.slice(cut).reverse());
      warp = [path[cut - 1], path[cut]];
    }
    if (chapter)
      for (let i = 3; i < path.length - 1; i += 5)
        if (!warp.includes(path[i])) arrows[path[i]] = path[i + 1];
    const fuel = chapter ? [path[6], path[Math.floor(path.length * 0.68)]] : [],
      energy = path.length - 1 - fuel.length * 5;
    return { path, w, arrows, warp, fuel, visited: [path[0]], energy, undo: 0 };
  }
  function travel(t, p) {
    let last = t.visited.at(-1);
    if (
      !t.path.includes(p) ||
      t.visited.includes(p) ||
      distance(last, p, t.w) !== 1 ||
      (t.arrows[last] !== undefined && t.arrows[last] !== p) ||
      p === t.warp[1] ||
      (p === t.path.at(-1) && t.visited.length < t.path.length - 1) ||
      t.energy < (p === t.warp[0] ? 2 : 1)
    )
      return false;
    t.visited.push(p);
    t.energy += t.fuel.includes(p) ? 4 : -1;
    if (p === t.warp[0]) {
      t.visited.push(t.warp[1]);
      t.energy--;
    }
    return true;
  }
  function undo(t) {
    if (t.visited.length === 1) return;
    do {
      let p = t.visited.pop();
      t.energy += t.fuel.includes(p) ? -4 : 1;
    } while (t.visited.at(-1) === t.warp[0]);
    t.undo++;
  }
  return { deck, field, toggle, solve, lamps, route, travel, undo };
})();
if (typeof module !== 'undefined') module.exports = Boards;
