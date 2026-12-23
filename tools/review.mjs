// Promote an explicitly reviewed batch; never use discovery results as publishable data.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { read, validate, root } from './catalog.mjs';
const [file, mode] = process.argv.slice(2);
assert(file, 'node tools/review.mjs reviewed.json [--apply]');
const batch = JSON.parse(readFileSync(file, 'utf8'));
assert(Array.isArray(batch) && batch.length, '请提供已审核的投稿数组，候选报告不能直接入库');
const games = read('games');
for (const item of batch) {
  const { id, added, title, model, author, url, source, tags, note, status, collection } = item;
  assert(
    item.decision === '通过' &&
      /^ext-[a-z0-9-]+$/.test(id) &&
      Number.isInteger(collection) &&
      collection >= 23,
    '仅接受经过审核的 ext- 条目，合集编号从 23 开始',
  );
  assert(
    ['入口待复核', '页面可访问（未实际试玩）', '已实测可玩', '相关工具/演示页可访问（非完整游戏）'].includes(
      status,
    ),
    '请选择准确的访问状态',
  );
  assert(item.evidence?.trim().length >= 6, '请记录 AI 参与依据');
  if (status === '已实测可玩') assert(item.playtest?.trim().length >= 10, '请记录实测日期、设备及操作结果');
  games.push({
    id,
    added,
    title,
    model,
    author,
    url,
    source,
    tags,
    note,
    status,
    collection,
    evidence: item.evidence,
    ...(item.playtest ? { playtest: item.playtest } : {}),
  });
}
validate(games, read('prompts'), read('editions'));
if (mode === '--apply') {
  const path = resolve(root, 'data/games.json');
  writeFileSync(path + '.tmp', '[\n' + games.map((g) => '  ' + JSON.stringify(g)).join(',\n') + '\n]\n');
  renameSync(path + '.tmp', path);
  console.log(`写入 ${batch.length} 条，请运行 node tools/build.mjs`);
} else console.log(`预检通过 ${batch.length} 条，未写入。`);
