'use strict';
// Positive pieces are red; square zero is the upper left from red's seat.
const Xiangqi = (() => {
  const K = 1,
    A = 2,
    E = 3,
    N = 4,
    R = 5,
    C = 6,
    P = 7;
  const start = () => {
    const b = Array(90).fill(0);
    for (const [i, v] of [R, N, E, A, K, A, E, N, R].entries()) {
      b[i] = -v;
      b[81 + i] = v;
    }
    for (let i of [19, 25]) {
      b[i] = -C;
      b[89 - i] = C;
    }
    for (let i = 27; i < 36; i += 2) {
      b[i] = -P;
      b[89 - i] = P;
    }
    return b;
  };
  const side = (y, s) => (s > 0 ? y >= 5 : y <= 4);
  function targets(b, i) {
    const s = Math.sign(b[i]),
      p = Math.abs(b[i]),
      x = i % 9,
      y = Math.floor(i / 9),
      out = [];
    function add(u, v) {
      if (u >= 0 && u < 9 && v >= 0 && v < 10 && b[v * 9 + u] * s <= 0) out.push(v * 9 + u);
    }
    if (p === P) {
      add(x, y - s);
      if (!side(y, s)) {
        add(x - 1, y);
        add(x + 1, y);
      }
      return out;
    }
    for (const [dx, dy] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      let u = x + dx,
        v = y + dy;
      if (p === R || p === C || p === K) {
        let screen = false;
        for (; u >= 0 && u < 9 && v >= 0 && v < 10; u += dx, v += dy) {
          const t = b[v * 9 + u];
          if (p === K) {
            if (t) {
              if (t === -s * K) add(u, v);
              break;
            }
            continue;
          }
          if (!t) {
            if (!screen) add(u, v);
            continue;
          }
          if (p === C && !screen) {
            screen = true;
            continue;
          }
          add(u, v);
          break;
        }
      }
      if (p === N && !b[(y + dy) * 9 + x + dx])
        for (let k of [-1, 1]) add(x + 2 * dx + k * dy, y + 2 * dy + k * dx);
      if (p === A || p === K) {
        let a = x + dx + (p === A ? dy : 0),
          d = y + dy - (p === A ? dx : 0);
        if (a >= 3 && a <= 5 && (s === 1 ? d >= 7 : d <= 2)) add(a, d);
      }
      if (p === E) {
        let a = x + dx + dy,
          d = y + dy - dx;
        if (!b[d * 9 + a] && side(2 * d - y, s)) add(2 * a - x, 2 * d - y);
      }
    }
    return out;
  }
  function move(b, [i, j]) {
    let a = b.slice();
    a[j] = a[i];
    a[i] = 0;
    return a;
  }
  function check(b, s) {
    const k = b.indexOf(s * K);
    if (k === -1) return true;
    for (let i = 0; i < 90; i++) if (b[i] * s < 0 && targets(b, i).includes(k)) return true;
    return false;
  }
  function legal(b, s, from) {
    const m = [];
    for (let i = from ?? 0; i <= (from ?? 89); i++)
      if (b[i] * s > 0)
        for (let j of targets(b, i)) {
          let a = [i, j];
          if (!check(move(b, a), s)) m.push(a);
        }
    return m;
  }
  const weight = [0, 20000, 200, 220, 430, 910, 460, 95];
  function score(b, s) {
    let n = 0;
    for (let i = 0; i < 90; i++)
      if (b[i]) {
        let p = Math.abs(b[i]),
          sign = Math.sign(b[i]),
          advance = sign > 0 ? 9 - Math.floor(i / 9) : Math.floor(i / 9);
        n +=
          sign *
          (weight[p] +
            (p === P
              ? advance * 8 + (advance >= 5 ? 90 : 0)
              : p === N || p === C
                ? 20 - 4 * Math.abs((i % 9) - 4)
                : 0));
      }
    return n * s;
  }
  function choose(b, s) {
    let best = null;
    function search(a, t, depth, lo, hi) {
      if (!a.includes(t * K)) return -1e6 - depth;
      if (!depth) return score(a, t);
      const list = legal(a, t);
      if (!list.length) return -1e6 - depth;
      list.sort((u, v) => weight[Math.abs(a[v[1]])] - weight[Math.abs(a[u[1]])]);
      let max = -Infinity;
      for (const m of list) {
        const val = -search(move(a, m), -t, depth - 1, -hi, -lo);
        if (val > max) {
          max = val;
          if (depth === 2) best = m;
        }
        lo = Math.max(lo, val);
        if (lo >= hi) break;
      }
      return max;
    }
    search(b, s, 2, -Infinity, Infinity);
    return best;
  }
  return { start, legal, move, check, choose, targets };
})();
if (typeof module !== 'undefined') module.exports = Xiangqi;
