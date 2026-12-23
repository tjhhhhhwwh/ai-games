// Automatic ingestion never runs remote JS, follows links, or accepts user-supplied copy.
import assert from 'node:assert/strict';
import { writeFileSync, appendFileSync } from 'node:fs';
import { root, read, validate, key } from './catalog.mjs';
import { assess, candidate, decide, change, submission, matches } from './policy.mjs';
import { api, submissions, search } from './sources.mjs';
process.chdir(root);
const command = (process.env.OPS_COMMAND || 'scan').trim();
const state = read('moderation'),
  games = read('games');
const counters = { found: 0, duplicate: 0, skipped: 0, failed: 0, rejected: 0, added: 0, pending: 0 };
const events = [];
async function inspect(c) {
  const r = api(`repos/${c.author}/${c.name}/readme`);
  if (r.encoding !== 'base64' || r.size > 250000) return null;
  const readme = Buffer.from(r.content, 'base64').toString('utf8');
  const res = await fetch(c.url, {
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    headers: { 'user-agent': 'HuanWan-Directory/1.0 (link verification)' },
  });
  if (res.status !== 200 || !/^text\/html\b/i.test(res.headers.get('content-type') || '')) {
    await res.body?.cancel();
    return null;
  }
  const chunks = [];
  let n = 0;
  for await (const chunk of res.body) {
    n += chunk.length;
    if (n > 2_000_000) return null;
    chunks.push(chunk);
  }
  return assess(c, readme, Buffer.concat(chunks).toString('utf8'));
}
function collect(full) {
  const batch = new Map();
  if (full) for (const { repo } of search()) batch.set(repo.id, repo);
  const names = new Set();
  for (const issue of submissions()) {
    const repo = submission(issue.evidence);
    if (!repo || names.has(repo.toLowerCase()) || names.size >= 30) continue;
    names.add(repo.toLowerCase());
    try {
      const r = api(`repos/${repo}`),
        c = candidate(r);
      if (c && /^https:\/\//.test(issue.url) && key(issue.url) === key(c.url)) batch.set(r.id, r);
    } catch {
      counters.failed++;
    }
  }
  return batch;
}
if (['scan', 'issues'].includes(command)) {
  for (const repo of collect(command === 'scan').values()) {
    counters.found++;
    const c = candidate(repo);
    if (!c) {
      counters.skipped++;
      continue;
    }
    if (state.rejected.includes(c.id)) {
      counters.rejected++;
      continue;
    }
    if (matches(games, c)) {
      counters.duplicate++;
      continue;
    }
    let result;
    try {
      result = await inspect(c);
    } catch {
      counters.failed++;
      continue;
    }
    if (!result) {
      counters.skipped++;
      continue;
    }
    const outcome = decide(state, games, result);
    counters[outcome]++;
    if (outcome === 'added') events.push(c.id);
  }
} else if (command.startsWith('approve ')) {
  const match = /^approve (ext-gh-(\d+)) ([a-f0-9]{20})$/.exec(command);
  assert(match && state.pending.some((p) => p.id === match[1] && p.rev === match[3]), '未找到该待审版本');
  const c = candidate(api(`repositories/${match[2]}`));
  assert(c && c.id === match[1], '仓库已不可用');
  const result = await inspect(c);
  assert(result && decide(state, games, result, match[3]) === 'added', '未通过来源、重复或可用性检测');
  counters.added++;
  events.push(c.id);
} else if (command !== 'deploy') change(state, games, command);
state.pending.sort((a, b) => a.id.localeCompare(b.id));
validate(games, read('prompts'), read('editions'));
if (process.argv.includes('--apply')) {
  if (counters.added)
    writeFileSync(
      'data/games.json',
      '[\n' + games.map((g) => '  ' + JSON.stringify(g)).join(',\n') + '\n]\n',
    );
  writeFileSync('data/moderation.json', JSON.stringify(state, null, 2) + '\n');
}
const report = `### 幻湾 · 自动采编\n检索 ${counters.found} · 重复 ${counters.duplicate} · 不符合收录条件 ${counters.skipped} · 读取失败 ${counters.failed} · 已拒绝 ${counters.rejected} · 新增 ${counters.added}\n\n待审 ${state.pending.length} · 下线 ${state.offline.length}\n\n${events.join(' ')}\n`;
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (!process.argv.includes('--apply'))
  console.log(
    '仅预演',
    games.filter((g) => events.includes(g.id)).map((g) => g.title),
    state.pending,
  );
