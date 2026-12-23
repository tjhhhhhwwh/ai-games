import { test } from 'node:test';
import assert from 'node:assert/strict';
import X from '../arcade/rules.js';
function perft(board, side, depth) {
  const moves = X.legal(board, side);
  return depth === 1
    ? moves.length
    : moves.reduce((sum, m) => sum + perft(X.move(board, m), -side, depth - 1), 0);
}
test('opening move counts and legal reply', () => {
  const b = X.start();
  assert.deepEqual(
    [1, 2, 3].map((n) => perft(b, 1, n)),
    [44, 1920, 79666],
  );
  const next = X.move(b, [64, 1]);
  assert.equal(b[1], -4);
  assert.equal(next[1], 6);
  assert.ok(X.legal(next, -1).some((m) => String(m) === String(X.choose(next, -1))));
});
test('cannon needs one screen, horses and elephants can be blocked', () => {
  const b = X.start();
  assert.ok(X.targets(b, 64).includes(1));
  b[19] = 0;
  assert.ok(!X.targets(b, 64).includes(1));
  b[19] = -6;
  b[28] = 7;
  assert.ok(!X.targets(b, 64).includes(1));
  b[73] = 7;
  assert.ok(!X.targets(b, 82).includes(63));
  assert.ok(!X.targets(b, 83).includes(63));
  b[47] = 3;
  assert.ok(!X.targets(b, 47).includes(27));
});
test('cannot uncover facing generals; pawns only move sideways after the river', () => {
  const b = Array(90).fill(0);
  b[4] = -1;
  b[85] = 1;
  b[49] = 5;
  assert.ok(!X.legal(b, 1, 49).some((m) => m[1] === 50));
  b[49] = 7;
  assert.ok(!X.targets(b, 49).includes(50));
  b[40] = 7;
  assert.ok(X.targets(b, 40).includes(41));
});
