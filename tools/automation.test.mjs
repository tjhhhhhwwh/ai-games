import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, published } from './catalog.mjs';
import { assess, candidate, decide, change, submission, matches } from './policy.mjs';
const repo = {
  id: 123,
  name: 'Night-Sky',
  owner: { login: 'Alice' },
  homepage: 'https://alice.github.io/Night-Sky/',
  topics: ['game', 'vibe-coding'],
  description: 'Explore space in a browser game made with Claude Code.',
};
const html = '<html><body><canvas></canvas><script src="game.js"></script></body></html>';
const item = candidate(repo);
const inspect = (text = '') => assess(item, text, html);
const fresh = () => ({ offline: [], pending: [], rejected: [] });
test('never request arbitrary submission URLs; require exact project site and AI evidence', () => {
  for (const homepage of [
    'http://alice.github.io/Night-Sky/',
    'https://alice.github.io.evil.org/Night-Sky/',
    'https://example.org',
    'https://alice.github.io/Night-Sky/?go=x',
    'https://alice.github.io/other/',
  ])
    assert.equal(candidate({ ...repo, homepage }), null);
  assert.equal(submission('https://github.com/Alice/Night-Sky'), 'Alice/Night-Sky');
  assert.equal(submission('https://example.org/Alice/Night-Sky'), null);
  assert.equal(assess({ ...item, description: 'game' }, 'just a game', html), null);
  assert.equal(assess(item, '', '<meta http-equiv="refresh">'), null);
  assert.ok(inspect());
});
test('only eligible non-sensitive metadata goes live; held candidates never silently pass', () => {
  const s = fresh(),
    games = [];
  const x = inspect('涉及赌\u200b博、血腥和ＮＳＦＷ');
  assert.ok(x.reasons.length >= 3);
  assert.equal(decide(s, games, x), 'pending');
  assert.equal(games.length, 0);
  assert.equal(decide(s, games, inspect()), 'pending');
  assert.equal(games.length, 0);
  assert.throws(() => decide(s, games, inspect(), x.rev));
  assert.equal(decide(s, games, inspect(), s.pending[0].rev), 'added');
  assert.equal(games.length, 1);
  assert.equal(s.pending.length, 0);
  assert.equal(decide(s, games, x), 'duplicate');
  assert.ok(matches(games, { ...games[0], id: 'ext-gh-2', source: 'https://github.com/other/demo' }));
});
test('sensitive reject blocks reimport; normal review deduplicates even while offline', () => {
  const s = fresh(),
    games = [],
    x = inspect('casino');
  decide(s, games, x);
  change(s, games, `reject ${x.game.id} ${x.rev}`);
  assert.equal(decide(s, games, inspect()), 'rejected');
  assert.equal(games.length, 0);
  const t = fresh();
  assert.equal(decide(t, games, inspect()), 'added');
  change(t, games, `off ${games[0].id}`);
  assert.equal(decide(t, games, inspect()), 'duplicate');
  assert.equal(t.offline.length, 1);
  change(t, games, `on ${games[0].id}`);
  assert.equal(t.offline.length, 0);
  for (const cmd of ['off ../../data', 'off nope', 'on unknown', 'reject x', 'off hw-lights; ls'])
    assert.throws(() => change(t, games, cmd));
});
test('unlisting removes all surfaces including linked practice and featured slots, without deleting sources', () => {
  const all = load(),
    hidden = ['hw-lights', ...all.editions.featured.map(([id]) => id)];
  const pub = published(all, hidden);
  for (const id of hidden) {
    assert.ok(!pub.games.some((g) => g.id === id));
    assert.ok(!pub.prompts.some((p) => p.gameId === id));
    assert.ok(!pub.editions.leads.includes(id));
    assert.ok(!pub.editions.topics.some((t) => t.games.includes(id)));
  }
  assert.equal(pub.editions.featured.length, 0);
  assert.ok(all.games.some((g) => g.id === 'hw-lights'));
});
