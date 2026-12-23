import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const read = (name) => JSON.parse(readFileSync(resolve(root, `data/${name}.json`), 'utf8'));
export function key(raw) {
  const url = new URL(raw, 'https://tjhhhhhwwh.github.io/ai-games/');
  for (const k of [...url.searchParams.keys()])
    if (/^(utm_.*|fbclid|gclid)$/i.test(k)) url.searchParams.delete(k);
  url.searchParams.sort();
  return url.host + url.pathname.replace(/\/+$/, '') + url.search + url.hash;
}
function remote(url) {
  const u = new URL(url);
  assert(
    /^https:\/\//.test(url) &&
      !u.username &&
      !u.password &&
      !u.port &&
      u.hostname.includes('.') &&
      !/\s/.test(url),
    `无效链接 ${url}`,
  );
}
const text = (v) => typeof v === 'string' && v.trim().length > 0;
function unique(set, value, what) {
  assert(!set.has(value), `重复${what}: ${value}`);
  set.add(value);
}
export function validate(games, prompts, editions) {
  const ids = new Set(),
    urls = new Set(),
    body = new Set();
  for (const item of [...games, ...prompts]) {
    assert(text(item.id) && /^[a-z0-9-]+$/.test(item.id), `无效 ID ${item.id}`);
    unique(ids, item.id, '编号');
    for (const k of ['title', 'url', 'added', 'model']) assert(text(item[k]), `${item.id} 缺少 ${k}`);
    assert(
      /^\d{4}-\d{2}-\d{2}$/.test(item.added) && new Date(item.added).toISOString().startsWith(item.added),
      `${item.id} 日期无效`,
    );
    if (item.author != null) assert(text(item.author));
  }
  const byId = new Map(games.map((g) => [g.id, g]));
  for (const g of games) {
    assert(
      text(g.note) &&
        text(g.status) &&
        Array.isArray(g.tags) &&
        g.tags.length &&
        g.tags.every(text) &&
        Number.isInteger(g.collection) &&
        g.collection > 0,
      `游戏资料不完整 ${g.id}`,
    );
    if (g.id.startsWith('ext-')) {
      assert(text(g.evidence), `缺少 AI 参与证据 ${g.id}`);
      if (g.status === '已实测可玩') assert(text(g.playtest), '缺少实测记录');
    }
    if (g.engine) {
      assert(
        ['lights', 'pairs', 'trail'].includes(g.engine) &&
          g.id === `hw-${g.engine}` &&
          g.url === `./games/${g.id}.html` &&
          text(g.how),
        `本站游戏入口无效 ${g.id}`,
      );
    } else remote(g.url);
    if (g.source) remote(g.source);
    if (!/^c\d+-\d+$/.test(g.id)) assert(text(g.author) && text(g.source), `${g.id} 需要作者、出处`);
    unique(urls, key(g.url), '作品链接');
  }
  for (const p of prompts) {
    assert(
      ['zh', 'en', 'ja', 'hu'].includes(p.language) && [p.kind, p.topic, p.author, p.text].every(text),
      `不完整的练习 ${p.id}`,
    );
    unique(body, p.text.trim(), '练习正文');
    if (p.gameId != null) assert(byId.has(p.gameId), `${p.id} 指向不存在的游戏 ${p.gameId}`);
    if (p.id.startsWith('hw-'))
      assert(p.gameId && p.url === `./games/${p.gameId}.html`, '本站配套练习需要关联作品');
    if (p.gameId && p.url === `./games/${p.gameId}.html`) continue;
    remote(p.url);
  }
  const { featured, leads, topics } = editions;
  assert(featured.length >= 3);
  for (const [id, art, caption] of featured)
    assert(
      byId.has(id) && /^[a-z]+$/.test(art) && existsSync(resolve(root, `art/${art}.png`)) && text(caption),
      `无效精选 ${id}`,
    );
  for (const t of topics) {
    assert(!['games', 'favorites', 'prompts', 'catalog', 'recent', 'originals'].includes(t.id));
    assert(text(t.title) && /^[a-z-]+$/.test(t.id) && t.games.length);
    unique(ids, t.id, '专题');
  }
  for (const group of [leads, featured.map(([id]) => id), ...topics.map((t) => t.games)])
    assert(
      new Set(group).size === group.length && group.every((id) => byId.has(id)),
      `无效推荐或专题 ${group}`,
    );
  return {
    games,
    prompts: prompts.map((p) => ({ ...p, game_url: byId.get(p.gameId)?.url ?? null })),
    editions,
  };
}
export const load = () => validate(read('games'), read('prompts'), read('editions'));

// Keep the full source of truth for restores and deduplication; publish only visible records.
export function published(all, offline = read('moderation').offline) {
  const blocked = new Set(offline);
  assert(
    offline.every((id) => all.games.some((g) => g.id === id)),
    '下线名单包含未知作品',
  );
  const visible = (id) => !blocked.has(id);
  const hiddenLinks = new Set(all.games.filter((g) => blocked.has(g.id)).map((g) => key(g.url)));
  const { featured, leads, topics } = all.editions;
  return {
    games: all.games.filter((g) => visible(g.id)),
    prompts: all.prompts.filter((p) => visible(p.gameId) && !hiddenLinks.has(key(p.url))),
    editions: {
      featured: featured.filter(([id]) => visible(id)),
      leads: leads.filter(visible),
      topics: topics.map((t) => ({ ...t, games: t.games.filter(visible) })).filter((t) => t.games.length),
    },
  };
}
