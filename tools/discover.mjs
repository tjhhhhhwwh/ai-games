// Manual, read-only sourcing. Never visit submitted URLs or execute candidate code.
import { submissions, search } from './sources.mjs';
import { load, key } from './catalog.mjs';
const { games } = load();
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
for (const issue of submissions())
  add({ ...issue, url: safeUrl(issue.url), evidence: safeUrl(issue.evidence) });
for (const { repo: r, q } of search()) {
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
console.log(JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
