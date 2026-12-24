import { test } from 'node:test';
import assert from 'node:assert/strict';
import X from '../arcade/rules.js';
test('notation, placement and increasing search budgets', (t) => {
  const b = X.start();
  assert.equal(X.notation(b, [64, 67]), '炮八平五');
  assert.equal(X.notation(b, [1, 20]), '馬２进３');
  assert.ok(X.valid(b, 1));
  assert.ok(!X.valid(Array(90).fill(0), 1));
  // The engine polls the clock every 64 nodes. Charge per poll, not for
  // unrelated CI load or garbage collection, while keeping all five limits.
  let elapsed = 0;
  let previousNodes = 0;
  t.mock.method(performance, 'now', () => (elapsed += 4));
  for (let level = 0; level < 5; level++) {
    const { move, depth, nodes } = X.analyze(b, 1, level);
    assert.ok(X.legal(b, 1).some((m) => String(m) === String(move)));
    assert.ok(depth >= Math.min(2, level + 1));
    assert.ok(nodes > previousNodes, `level ${level} should search more nodes`);
    previousNodes = nodes;
  }
});
test('30 distinct forced checkmates against every legal reply', async () => {
  const { default: p } = await import('../arcade/puzzles.js');
  assert.equal(new Set(p.map((t) => String(t.board))).size, 30);
  function solve(b, node) {
    const { m, replies } = node;
    assert.ok(X.legal(b, 1).some((v) => String(v) === String(m)));
    let a = X.move(b, m);
    assert.ok(X.check(a, -1));
    const repliesAll = X.legal(a, -1);
    assert.equal(Object.keys(replies).length, repliesAll.length);
    return 1 + Math.max(0, ...repliesAll.map((r) => solve(X.move(a, r), replies[r])));
  }
  p.forEach((t, i) => {
    assert.ok(X.valid(t.board, 1));
    assert.equal(solve(t.board, t.line), 1 + Math.floor(i / 10));
  });
});
test('deterministic routes, four distinct skills, costs, changing boss', async () => {
  const { default: Q } = await import('../arcade/quest.js');
  assert.deepEqual(Q.create(42, 0, 0).map, Q.create(42, 2, 1).map);
  assert.notDeepEqual(Q.create(42, 0, 0).map, Q.create(41, 0, 0).map);
  assert.equal(new Set(Q.jobs.map((a) => a.skill)).size, 4);
  for (let j = 0; j < 4; j++) {
    let s = Q.create(42, j, 0);
    Q.enter(s, 0);
    let before = structuredClone(s);
    Q.hit(s, 3);
    assert.deepEqual(s, before);
    Q.hit(s, 1);
    assert.equal(s.mp, 2);
    Q.hit(s, 2);
    assert.equal(s.mp, 0);
    s.step = 8;
    Q.enter(s, 0);
    s.enemy.hp = Math.ceil(s.enemy.max / 2);
    Q.hit(s, 0);
    assert.equal(s.enemy.stage, 2);
    assert.ok(s.enemy.minion > 0);
  }
});
test('six flight routes, finite bounds, boost and endless', async () => {
  const { default: W } = await import('../arcade/wind.js');
  const routes = new Set();
  for (let i = 0; i < 6; i++) {
    const s = W.start(i, 0, 0, 7);
    routes.add(s.gates.map((g) => g.y).join());
    for (const g of s.gates) assert.ok(g.y >= 155 && g.y <= 460);
    let charge = s.charge;
    W.step(s, { boost: true });
    assert.ok(charge > s.charge);
    s.dist = s.gates[0].x - 206;
    s.y = 590;
    W.step(s, {});
    assert.equal(s.lives, W.ships[0].hp - 1);
  }
  assert.equal(routes.size, 6);
  const e = W.start(0, 1, 0, 42);
  for (let i = 0; i < 60; i++) {
    let g = e.gates[0];
    e.dist = g.x - 206;
    e.y = g.y;
    W.step(e, {});
  }
  assert.equal(e.n, 60);
  assert.ok(!e.end);
  assert.ok(e.gates.length < 10);
});
test('all puzzle chapters are distinct, solvable and on budget', async () => {
  const { default: B } = await import('../arcade/boards.js');
  const ids = new Set();
  for (let i = 0; i < 24; i++) {
    const l = B.lamps(i);
    ids.add(JSON.stringify(l.lit));
    assert.ok(l.lit.includes(false));
    const steps = B.solve(l);
    assert.ok(steps.length <= l.limit);
    for (let p of steps) B.toggle(l, p);
    assert.ok(l.lit.every(Boolean));
    const t = B.route(i);
    ids.add(JSON.stringify(t.path));
    assert.equal(new Set(t.path).size, t.path.length);
    for (const p of t.path.slice(1)) if (!t.visited.includes(p)) assert.ok(B.travel(t, p));
    assert.deepEqual(t.visited, t.path);
    assert.ok(t.energy >= 0);
  }
  assert.equal(ids.size, 48);
  for (let w of [4, 6]) {
    const d = B.deck(w, 94);
    assert.equal(d.length, w * w);
    for (let v of new Set(d)) assert.equal(d.filter((u) => u === v).length, 2);
  }
});
test('flight time trials can finish with each craft in each region', async () => {
  const { default: W } = await import('../arcade/wind.js');
  for (let r = 0; r < 6; r++)
    for (let j = 0; j < 3; j++) {
      const s = W.start(r, 2, j, 813 + r);
      while (!s.end && s.tick < 3000)
        W.step(s, { up: s.y + s.v * 0.23 > s.gates[0].y, boost: s.charge >= 0.5 });
      assert.equal(s.end, 'won');
    }
});
test('a wormhole transit and its undo restore fuel and position', async () => {
  const { default: B } = await import('../arcade/boards.js');
  for (let i = 16; i < 24; i++) {
    const t = B.route(i);
    for (const p of t.path.slice(1)) {
      if (p === t.warp[0]) break;
      assert.ok(B.travel(t, p));
    }
    const prev = structuredClone(t);
    assert.ok(B.travel(t, t.warp[0]));
    assert.equal(t.visited.at(-1), t.warp[1]);
    B.undo(t);
    assert.equal(t.energy, prev.energy);
    assert.deepEqual(t.visited, prev.visited);
  }
});
test('checkmate recordings are locally packaged PCM clips', async () => {
  const { readFileSync } = await import('node:fs');
  for (const name of ['metal-clang', 'punch-hit', 'bell-ding']) {
    const data = readFileSync(new URL('../arcade/sfx/' + name + '.wav', import.meta.url));
    assert.equal(data.toString('ascii', 0, 4), 'RIFF');
    assert.equal(data.toString('ascii', 8, 12), 'WAVE');
    assert.ok(data.length > 28000);
  }
});
