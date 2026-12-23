// Offline editorial report. Only issue a HEAD for published, allowlisted ordinary pages.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { load, published, root } from './catalog.mjs';
const curl = promisify(execFile);
const allowed = [
  'github.io',
  'netlify.app',
  'pages.dev',
  'vercel.app',
  'itch.io',
  'spawn.co',
  'patch.gg',
  'astrocade.com',
  'github.com',
];
const games = published(load()).games;
const checked = new Map();
const hosts = new Map();
for (const g of games) {
  if (g.engine) {
    checked.set(g.id, { result: existsSync(resolve(root, g.url)) ? '本站页面存在' : '本站页面缺失' });
    continue;
  }
  const url = new URL(g.url);
  if (
    !allowed.some((d) => url.hostname === d || url.hostname.endsWith('.' + d)) ||
    /下载|源码|商店|分享/.test(g.status) ||
    url.search ||
    /\.(zip|exe|apk|dmg|pdf)$/i.test(url.pathname)
  )
    continue;
  if (!hosts.has(url.hostname)) hosts.set(url.hostname, []);
  hosts.get(url.hostname).push(g);
}
const queue = [...hosts.values()];
async function worker() {
  while (queue.length) {
    for (const g of queue.shift()) {
      let code = 0;
      try {
        const res = await curl(
          'curl',
          [
            '-q',
            '--head',
            '--silent',
            '--output',
            '/dev/null',
            '--write-out',
            '%{http_code}',
            '--proto',
            '=https',
            '--max-time',
            '8',
            '--connect-timeout',
            '4',
            '--user-agent',
            'HuanWan-Directory/1.0 (link verification)',
            '--',
            g.url,
          ],
          { timeout: 10000 },
        );
        code = Number(res.stdout);
      } catch {
        /* A timeout is not a takedown. */
      }
      const result =
        code >= 200 && code < 300
          ? '页面响应（未试玩）'
          : code >= 300 && code < 400
            ? '跳转（未跟随）'
            : code === 404 || code === 410
              ? '疑似失效，需复核'
              : '未确认，需复核';
      checked.set(g.id, { code: code || null, result });
      await delay(500);
      if (code === 429) break;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const rows = games.map((g) => ({ id: g.id, url: g.url, ...(checked.get(g.id) || { result: '未检查' }) }));
console.log(JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  const counts = new Map();
  for (const r of rows) counts.set(r.result, (counts.get(r.result) || 0) + 1);
  const details = rows
    .filter((r) => /复核|缺失|跳转/.test(r.result))
    .map((r) => `- ${r.id} · ${r.code || '—'} · ${r.result}`);
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### 链接巡检 · ${rows.length} 项\n\n${[...counts].map(([k, v]) => `${k} ${v}`).join(' · ')}\n\n${details.join('\n')}\n`,
  );
}
