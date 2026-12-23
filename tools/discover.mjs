// Manual, read-only sourcing. Never visit submitted URLs or execute candidate code.
import { execFileSync } from 'node:child_process';
import { load, key } from './catalog.mjs';
const { games } = load();
const api = (...args) =>
  JSON.parse(
    execFileSync('gh', ['api', '--method', 'GET', ...args], {
      encoding: 'utf8',
      timeout: 45000,
      maxBuffer: 8e6,
    }),
  );
const seen = new Set(games.flatMap((g) => [g.url, g.source].filter(Boolean).map(key)));
const rows = [];
function safeUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol === 'https:' && !u.username && !u.password && !u.port && u.hostname.includes('.'))
      return u.href;
  } catch {}
  return null;
}
function add(item) {
  const keys = [item.url, item.source].filter(Boolean).map(key);
  if (!keys.length || keys.some((v) => seen.has(v))) return;
  keys.forEach((v) => seen.add(v));
  rows.push({ ...item, review: '待人工核验' });
}
const issues = api('repos/tjhhhhhwwh/ai-games/issues', '-f', 'state=open', '-f', 'per_page=100');
for (const issue of issues) {
  if (issue.pull_request || !issue.title.startsWith('[投稿]')) continue;
  const field = (label) => issue.body?.split(`### ${label}\n`)[1]?.trimStart().split('\n')[0].trim() || '';
  add({
    channel: '投稿',
    title: field('游戏名称') || issue.title,
    author: field('公开署名'),
    source: issue.html_url,
    url: safeUrl(field('作品入口')),
    evidence: safeUrl(field('AI 创作说明或作者原帖链接')),
  });
}
const queries = [
  'topic:vibe-coding topic:game',
  'topic:ai-generated topic:game',
  'topic:vibe-coded topic:browser-game',
];
for (const q of queries) {
  const result = api(
    'search/repositories',
    '-f',
    `q=${q} archived:false fork:false`,
    '-f',
    'per_page=30',
    '-f',
    'sort=updated',
  );
  for (const r of result.items) {
    const url = safeUrl(r.homepage);
    if (!url || url.startsWith('https://github.com/')) continue;
    add({
      channel: 'GitHub',
      title: r.name,
      author: r.owner.login,
      url,
      source: r.html_url,
      evidence: q,
      description: r.description?.slice(0, 180) || '',
      updated: r.pushed_at,
    });
  }
}
console.log(JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
