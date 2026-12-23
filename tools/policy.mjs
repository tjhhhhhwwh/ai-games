import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { key } from './catalog.mjs';

// Only use issue fields to identify a repository. Never publish or visit free-form submissions.
export function submission(url) {
  return /^https:\/\/github\.com\/([a-z0-9-]{1,39}\/[a-z0-9][a-z0-9_.-]{0,99})\/?$/i.exec(url)?.[1] ?? null;
}
export function candidate(r) {
  const author = r.owner?.login,
    name = r.name;
  if (
    !Number.isSafeInteger(r.id) ||
    r.id <= 0 ||
    r.archived ||
    r.fork ||
    r.disabled ||
    r.private ||
    !/^[a-z0-9][a-z0-9-]{0,38}$/i.test(author || '') ||
    !/^[a-z0-9][a-z0-9_.-]{0,99}$/i.test(name || '')
  )
    return null;
  const url = `https://${author.toLowerCase()}.github.io/${name}/`;
  if (
    ![url, url.slice(0, -1)].includes(r.homepage?.trim().replace(/^https:\/\/[^/]+/i, (h) => h.toLowerCase()))
  )
    return null;
  return {
    id: `ext-gh-${r.id}`,
    author,
    name,
    url,
    source: `https://github.com/${author}/${name}`,
    description: r.description || '',
    topics: [...(r.topics || [])].sort(),
  };
}
const rules = [
  [
    '成人内容',
    /色情|成人|情色|裸体|裸露|性爱|性暗示|性侵|约炮|黄游|擦边|恋童|性虐|18\s*\+|r[- ]?18|nsfw|porn|xxx|hentai|erotic|nude|nudity|sexual|fetish|onlyfans|\b(?:sex|adult|sexy|naked)\b|アダルト|エロ|야동|성인/,
  ],
  [
    '博彩与金融',
    /赌博|赌场|博彩|下注|棋牌|老虎机|彩票|虚拟币|加密货币|区块链|提现|casino|gambl|betting|poker|blackjack|slot machine|real.money|crypto|bitcoin|web3|\bnft\b|play.to.earn|airdrop/,
  ],
  [
    '暴力与自伤',
    /血腥|暴力|屠杀|斩首|虐杀|杀人|恐袭|自杀|自残|毒品|吸毒|枪战|suicid|self.harm|gore|bloody|graphic violence|massacre|murder|torture|shoot(?:er|ing)|drug abuse/,
  ],
  [
    '仇恨与政治',
    /极端主义|仇恨|种族歧视|纳粹|恐怖主义|政治|选举|政党|宗教冲突|racis[mt]|hate.speech|nazi|terroris|politic|election|extremis/,
  ],
  [
    '支付与隐私',
    /付费|充值|收集个人|身份证|真实姓名|必须登录|付费解锁|in.app.purchase|payment required|login required|credit card|seed phrase|wallet connect/,
  ],
];
const genres = [
  [/puzzle|解谜|guess|quiz/i, '解谜'],
  [/strategy|策略|tactics/i, '策略'],
  [/rpg|角色扮演/i, 'RPG'],
  [/simulator|simulation|模拟/i, '模拟'],
  [/space|planet|星际|太空/i, '太空'],
  [/racing|drift|赛车/i, '竞速'],
  [/adventure|platformer|冒险|petualangan/i, '冒险'],
  [/football|soccer|sport|足球/i, '体育'],
  [/3d|three\.js/i, '3D'],
  [/action|arcade|动作/i, '动作'],
];
export function assess(c, readme, html) {
  if (
    !c ||
    !/<(?:html|body|canvas)\b/i.test(html) ||
    !/<(?:script|canvas)\b/i.test(html) ||
    /<meta\b[^>]*http-equiv\s*=\s*['"]?refresh|<input\b[^>]*type\s*=\s*['"]?password|<iframe\b/i.test(html)
  )
    return null;
  const info = [c.name, c.description, ...c.topics].join(' ');
  if (
    !/game|rpg|puzzle|arcade|游戏|遊戲|ゲーム|게임/i.test(info) ||
    /game[- ]engine|starter[- ]kit|game[- ]template|游戏引擎/i.test(info)
  )
    return null;
  const evidence = `${c.description}\n${readme}`.normalize('NFKC');
  // Search topics alone are not evidence. Do not treat ordinary in-game AI as AI-assisted development.
  const ai =
    /(?:built|coded|created|made|developed|written|generated|programmed|implemented|powered|brought to life).{0,54}\b(?:claude|codex|chatgpt|gpt-?\d|gemini|copilot|cursor|ai)\b|\bai[- ](?:assisted|generated|coded)\b|\bvibe[- ]?cod(?:ing|ed)\b|(?:ai|claude|codex|gemini|chatgpt).{0,14}(?:制作|生成|编程|开发|创作)|바이브 코딩/i;
  if (
    !ai.test(evidence) ||
    /(?:no|without|not using) (?:generative )?ai\b|未(?:使用|采用)\s*ai/i.test(evidence)
  )
    return null;
  const fields = [c.author, info, readme, html]
    .join('\n')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{Cf}\u0300-\u036f]/gu, '')
    .replace(/[_-]+/g, ' ');
  const reasons = rules.filter(([, re]) => re.test(fields)).map(([name]) => name);
  const tags = genres
    .filter(([re]) => re.test(info))
    .slice(0, 3)
    .map(([, name]) => name);
  if (!tags.length) tags.push('休闲');
  const title = c.name.replace(/[-_]+/g, ' ');
  const game = {
    id: c.id,
    title,
    author: c.author,
    url: c.url,
    source: c.source,
    model: '未披露',
    tags,
    collection: 23,
    added: new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10),
    note: `${c.author} 的${tags.join('、')}类网页作品。操作方式和设备要求请查看项目说明。`,
    status: '页面可访问（未实际试玩）',
    evidence: '根据公开仓库简介或 README 中的 AI 辅助创作说明自动收录，未独立核实。',
  };
  // Bind approval to the reviewed snapshot, not a mutable URL or a wall-clock date.
  const rev = createHash('sha256')
    .update(JSON.stringify([c, readme, html, reasons]))
    .digest('hex')
    .slice(0, 20);
  return { game, reasons, rev };
}
export function matches(games, c) {
  const identity = (s) =>
    key(s)
      .replace(/\.git$/i, '')
      .toLowerCase();
  const urls = new Set([identity(c.url), identity(c.source)]);
  return games.some(
    (g) => g.id === c.id || urls.has(identity(g.url)) || (g.source && urls.has(identity(g.source))),
  );
}
export function decide(state, games, result, approval) {
  const { game, reasons, rev } = result,
    id = game.id;
  const held = state.pending.find((p) => p.id === id);
  if (approval !== undefined)
    assert(held && held.rev === approval && rev === approval, '待审内容已变化，请重新采集后复核');
  if (state.rejected.includes(id)) return 'rejected';
  if (matches(games, game)) return 'duplicate';
  state.pending = state.pending.filter((p) => p.id !== id);
  if ((reasons.length || held) && !approval) {
    state.pending.push({ id, rev, reasons: reasons.length ? reasons : ['历史敏感命中'] });
    return 'pending';
  }
  games.push(game);
  return 'added';
}
export function change(state, games, cmd) {
  const parts = cmd.split(' '),
    [action, id, rev] = parts;
  if (action === 'reject') {
    assert(
      parts.length === 3 && state.pending.some((p) => p.id === id && p.rev === rev),
      '找不到对应待审版本',
    );
    state.pending = state.pending.filter((p) => p.id !== id);
    state.rejected.push(id);
    return;
  }
  assert(
    parts.length === 2 && ['off', 'on'].includes(action) && games.some((g) => g.id === id),
    '未知操作或作品',
  );
  if (action === 'off') state.offline = [...new Set([...state.offline, id])];
  else state.offline = state.offline.filter((x) => x !== id);
}
