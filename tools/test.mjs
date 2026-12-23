import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, validate, key } from './catalog.mjs';
const { games, prompts, editions } = load();
test('stable ID joins survive URL changes', () => {
  const data = structuredClone(games);
  const p = prompts.find((p) => p.gameId === 'c1-002');
  data.find((g) => g.id === p.gameId).url = 'https://example.org/game';
  const updated = validate(data, prompts, editions);
  assert.equal(updated.prompts.find((x) => x.id === p.id).game_url, 'https://example.org/game');
});
test('deduplicate referral URLs, preserve distinct game routes', () => {
  assert.equal(key('https://example.org/game/?utm_source=test'), key('https://EXAMPLE.org/game'));
  assert.notEqual(key('https://example.org/#a'), key('https://example.org/#b'));
});
test('reject duplicates, invalid URLs, stale references and invalid dates', () => {
  for (const bad of [
    { id: 'c1-002' },
    { url: 'javascript:void(0)' },
    { url: games[4].url },
    { added: '2026-02-30' },
    { author: '' },
  ])
    assert.throws(() =>
      validate(
        [
          ...games,
          {
            ...games[3],
            id: 'ext-test',
            evidence: '作者开发日志中的 AI 使用说明',
            url: 'https://example.org/demo',
            ...bad,
          },
        ],
        prompts,
        editions,
      ),
    );
  assert.throws(() => validate(games, [{ ...prompts[0], gameId: 'removed' }], editions));
  assert.throws(() => validate(games, prompts, { ...editions, leads: ['deleted'] }));
});
