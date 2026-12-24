'use strict';
// Positive pieces are red; square zero is the upper left from red's seat.
function createXiangqi() {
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
  function valid(b, turn) {
    if (
      !Array.isArray(b) ||
      b.length !== 90 ||
      !b.every((v) => Number.isInteger(v) && Math.abs(v) <= 7) ||
      ![1, -1].includes(turn)
    )
      return false;
    for (let s of [1, -1]) {
      if (!b.includes(s)) return false;
      let left = [0, 1, 2, 2, 2, 2, 2, 5],
        files = new Set();
      for (let i = 0; i < 90; i++)
        if (b[i] * s > 0) {
          let p = b[i] * s,
            n = s > 0 ? 89 - i : i,
            x = n % 9,
            y = Math.floor(n / 9);
          if (--left[p] < 0) return false;
          if (p === K && (y > 2 || x < 3 || x > 5)) return false;
          if (p === A && ![3, 5, 13, 21, 23].includes(n)) return false;
          if (p === E && ![2, 6, 18, 22, 26, 38, 42].includes(n)) return false;
          if (p === P && y < 5) {
            if (y < 3 || x % 2 || files.has(x)) return false;
            files.add(x);
          }
        }
    }
    return !check(b, -turn);
  }
  const glyph = (p) => (p > 0 ? ' 帅仕相马车炮兵' : ' 将士象馬車砲卒')[Math.abs(p)];
  function notation(b, [i, j]) {
    const p = b[i],
      s = Math.sign(p),
      num = (n) => (s > 0 ? '〇一二三四五六七八九' : '０１２３４５６７８９')[n],
      file = (x) => num(s > 0 ? 9 - (x % 9) : (x % 9) + 1),
      d = (Math.floor(i / 9) - Math.floor(j / 9)) * s;
    let peers = [];
    for (let k = i % 9; k < 90; k += 9) if (b[k] === p) peers.push(k);
    if (s < 0) peers.reverse();
    const at = peers.indexOf(i),
      first =
        peers.length === 1
          ? glyph(p) + file(i)
          : (at === 0 ? '前' : at === peers.length - 1 ? '后' : peers.length === 3 ? '中' : num(at + 1)) +
            glyph(p);
    return (
      first + (d > 0 ? '进' : d < 0 ? '退' : '平') + (d && i % 9 === j % 9 ? num(Math.abs(d)) : file(j))
    );
  }
  // Iterative deepening: keep the last completed iteration on timeout.
  function analyze(b, s, level = 2) {
    const [maxDepth, ms, extra] = [
      [1, 80, 0],
      [2, 170, 0],
      [3, 410, 1],
      [5, 970, 2],
      [7, 2050, 4],
    ][level];
    const until = performance.now() + ms,
      stop = {},
      table = new Map(),
      win = 1e6;
    let nodes = 0,
      answer = { move: legal(b, s)[0], depth: 0 };
    function visit(a, t, d, alpha, beta, ply) {
      if ((++nodes & 63) === 0 && performance.now() > until) throw stop;
      const inCheck = check(a, t),
        quiet = d <= 0 && !inCheck;
      if (d <= -extra && !inCheck) return score(a, t);
      let key = d > 0 ? t + ':' + a.join(',') : null,
        old = key && table.get(key);
      if (old && old.depth >= d && old.exact && ply > 0) return old.value;
      let list = legal(a, t);
      if (!list.length) return -win + ply;
      if (d <= -extra) return score(a, t);
      let val = quiet ? score(a, t) : -Infinity,
        pick = null,
        startAlpha = alpha;
      if (quiet) {
        if (val >= beta) return val;
        alpha = Math.max(alpha, val);
        list = list.filter((m) => a[m[1]]);
      }
      const rank = ([i, j]) =>
        (old && old.pick?.[0] === i && old.pick[1] === j ? 100000 : 0) +
        weight[Math.abs(a[j])] * 10 -
        weight[Math.abs(a[i])];
      list.sort((x, y) => rank(y) - rank(x));
      for (let m of list) {
        let v = -visit(move(a, m), -t, d - 1, -beta, -alpha, ply + 1);
        if (v > val) {
          val = v;
          pick = m;
        }
        alpha = Math.max(alpha, val);
        if (alpha >= beta) break;
      }
      if (key) table.set(key, { depth: d, value: val, pick, exact: val > startAlpha && val < beta });
      return val;
    }
    for (let depth = 1; depth <= maxDepth; depth++)
      try {
        const value = visit(b, s, depth, -Infinity, Infinity, 0);
        answer = { move: table.get(s + ':' + b.join(','))?.pick || null, value, depth };
        if (Math.abs(value) > win - 100) break;
      } catch (e) {
        if (e !== stop) throw e;
        break;
      }
    return { ...answer, nodes };
  }
  const choose = (b, s, l = 1) => analyze(b, s, l).move;
  return { start, legal, move, check, targets, score, valid, notation, glyph, choose, analyze };
}
const Xiangqi = createXiangqi();
if (typeof module !== 'undefined') module.exports = Xiangqi;
