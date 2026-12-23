import { execFileSync } from 'node:child_process';
export const api = (...args) =>
  JSON.parse(
    execFileSync('gh', ['api', '--method', 'GET', ...args], {
      encoding: 'utf8',
      timeout: 25000,
      maxBuffer: 2 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
export function* submissions() {
  const issues = api('repos/tjhhhhhwwh/ai-games/issues', '-f', 'state=open', '-f', 'per_page=100');
  for (const issue of issues) {
    if (issue.pull_request || !issue.title.startsWith('[投稿]')) continue;
    const field = (label) => issue.body?.split(`### ${label}\n`)[1]?.trimStart().split('\n')[0].trim() || '';
    yield {
      channel: '投稿',
      title: field('游戏名称'),
      author: field('公开署名'),
      url: field('作品入口'),
      source: issue.html_url,
      evidence: field('AI 创作说明或作者原帖链接'),
    };
  }
}
export function* search() {
  for (const q of [
    'topic:vibe-coding topic:game',
    'topic:ai-generated topic:game',
    'topic:vibe-coded topic:browser-game',
  ]) {
    const result = api(
      'search/repositories',
      '-f',
      `q=${q} archived:false fork:false`,
      '-f',
      'per_page=30',
      '-f',
      'sort=updated',
    );
    for (const repo of result.items) yield { repo, q };
  }
}
