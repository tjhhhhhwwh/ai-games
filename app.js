'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const paths = {
  pad: 'M8 6h8q4 0 5 6l1 5q-1 5-5 1l-2-2H9l-2 2q-4 4-5-1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.3M18 10h.3',
  heart: 'M12 21 3.6 13C-2 7.2 6 0 12 6.6 18 0 26 7.2 20.4 13Z',
  code: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  shuffle: 'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
  order: 'M3 5h12M3 11h9M3 17h6m9-9v13m-4-4 4 4 4-4',
  filter:
    'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Zm5 10a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Z',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6',
  play: 'm7 5 11 7-11 7Z',
  pause: 'M9 6v12m6-12v12',
  github:
    'M9 22v-3.5c-4 1-4-2-6-2.5m12 6v-3.5q0-1.5-1-2.2c4-.5 6.5-2 6.5-6.4 0-1.7-.6-3-1.6-4 .3-.9.4-2.2-.2-3.8-1.6 0-3.2.9-4.1 1.5a13 13 0 0 0-5.2 0C8.5 3 6.9 2.1 5.3 2.1c-.6 1.6-.5 2.9-.2 3.8-1 1-1.6 2.3-1.6 4 0 4.4 2.5 5.9 6.5 6.4-.6.5-1 1.2-1 2.2',
  layers: 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2q0-5 8-5t8 5v2',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow: 'M5 19 19 5M6 5h13v13',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  down: 'm6 9 6 6 6-6',
  spark: 'm10 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm9-2v5m-2.5-2.5h5',
};
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
$$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
const external = (url, label, cls = '') =>
  /^https?:\/\//.test(url)
    ? `<a href="${esc(url)}" class="${cls}" rel="noopener noreferrer" target="_blank">${label} ${icon('arrow')}</a>`
    : '';
const { games, prompts, editions } = catalog;
// Never replace a missing preview with a different game's image.
document.addEventListener(
  'error',
  (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.dataset.cover) return;
    const game = entries.get(image.dataset.cover);
    if (!game) return;
    delete image.dataset.cover;
    image.src = titlePoster(game);
    image.alt = game.title + ' · 主题海报';
    const label = image.parentElement.querySelector('.art-label');
    if (label) label.textContent = '主题海报';
  },
  true,
);
const internal = (id, label, cls = '') => `<a class="${cls}" href="./games/${id}.html">${label}</a>`;
const playLink = (g, cls = '') => internal(g.id, `立即玩 ${icon('play')}`, cls);
const original = (g) => g.id.startsWith('hw-');
const promptLink = (g) =>
  original(g) ? internal(g.gameId, '关联作品', 'visit') : external(g.url, '参考来源', 'visit');
const topics = [
  { id: 'catalog', title: '全部作品' },
  { id: 'rpg', title: 'RPG · 角色扮演', genre: 'RPG' },
  { id: 'worlds', title: '3D 世界', genre: '3D' },
  { id: 'recent', title: '最新收录' },
  { id: 'originals', title: '站内可玩' },
  ...editions.topics,
];
$('#topics').innerHTML = topics.map((t) => `<a href="#${t.id}">${esc(t.title)}</a>`).join('');
let shelf;
const entries = new Map([...games, ...prompts].map((g) => [g.id, g]));

const short = (s) => s.replace('Claude ', '');
const isPrompt = (g) => typeof g.text === 'string';

const title = (g) => g.title.split('（')[0] || g.title;
const description = (g) => g.title.match(/（(.+)）$/)?.[1] || g.note;
const features = editions.featured.map(([id, art, caption]) => ({ game: entries.get(id), art, caption }));
const leads = editions.leads.map((id) => entries.get(id));
const picks = [...new Set([...leads, ...games])];
const promptsByGame = new Map();
for (const p of prompts) {
  const id = p.gameId;
  if (!id) continue;
  if (!promptsByGame.has(id)) promptsByGame.set(id, []);
  promptsByGame.get(id).push(p);
}
const linkedPrompts = (g) => promptsByGame.get(g.id) || [];
$('#game-total').textContent = games.length;
$('#prompt-total').textContent = prompts.length;
let toastTimer;
function toast(message) {
  ($('dialog[open]') || document.body).append($('#toast'));
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 2600);
}
let saved = new Set();
try {
  saved = new Set(
    JSON.parse(localStorage.getItem('blue-isle:stars') || '[]').filter((id) => entries.has(id)),
  );
} catch {}
function updateStars() {
  $('#saved').textContent = saved.size || '';
  $$('.heart').forEach((b) => {
    const liked = saved.has(b.dataset.save);
    b.setAttribute('aria-pressed', liked);
    b.setAttribute('aria-label', liked ? '取消收藏' : '加入收藏');
  });
}
function save(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem('blue-isle:stars', JSON.stringify([...saved]));
  } catch {
    toast('本次收藏仅在当前页面有效');
  }
  updateStars();
  if (tab === 'favorites') {
    chips();
    render();
  }
}
const heart = (g) => `<button class="heart" data-save="${g.id}">${icon('heart')}</button>`;
function image(g) {
  return `<div class="cover"><img class="poster" loading="lazy" data-cover="${g.id}" src="${poster(g)}" alt="${esc(title(g))} · ${artLabel(g)}">${g.engine ? '' : `<span class="art-label">${artLabel(g)}</span>`}</div>`;
}
async function copy(g) {
  const text = g.text;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    ($('dialog[open]') || document.body).append(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
    } finally {
      el.remove();
    }
    if (!ok) {
      detail(g);
      return toast('请选中提示词手动复制');
    }
  }
  toast('已复制幻湾提示词');
}
let tab,
  model = '',
  tag = '',
  lang = '',
  limit = 16,
  results = [];
const options = (values, all, fn = (v) => v) =>
  `<option value="">${all}</option>` +
  values.map((v) => `<option value="${esc(v)}">${esc(fn(v))}</option>`).join('');
$('#collection').innerHTML = options(
  [...new Set(games.map((g) => g.collection))].sort((a, b) => a - b),
  '全部合集',
  (v) => '合集 ' + String(v).padStart(2, '0'),
);
$('#source').innerHTML = options([...new Set(prompts.map((p) => p.url))], '全部来源', (url) => {
  let p = prompts.find((p) => p.url === url);
  return `${p.author} · ${p.title.slice(0, 20)}`;
});
$('#kind').innerHTML = options([...new Set(prompts.map((p) => p.kind))], '全部类型');
const tags = ['RPG', '3D', '探索', '模拟', '竞速', '射击', '休闲', '解谜', '动作', '像素'];
const languages = { zh: '中文', en: '英文', ja: '日文', hu: '匈牙利文' };
function chips() {
  const chip = (kind, v, label, selected, n) =>
    `<button data-${kind}="${esc(v)}" aria-pressed="${v === selected}">${esc(label)}${n === undefined ? '' : `<small>${n}</small>`}</button>`;
  const pool =
    tab === 'games' ? selectedGames() : tab === 'prompts' ? prompts : [...saved].map((id) => entries.get(id));
  const models = [...new Set(pool.map((g) => g.model))];
  $('#chips').innerHTML =
    chip('model', '', '全部模型', model, pool.length) +
    models.map((m) => chip('model', m, short(m), model, pool.filter((g) => g.model === m).length)).join('');
  $('#genres').innerHTML =
    tab === 'games'
      ? chip('tag', '', '全部类型', tag) +
        (tag && !tags.includes(tag) ? [tag, ...tags] : tags).map((t) => chip('tag', t, t, tag)).join('')
      : chip('lang', '', '全部语言', lang) +
        Object.entries(languages)
          .map(([l, t]) => chip('lang', l, t, lang))
          .join('');
}
function changeFilter(key, value) {
  if (key === 'model') model = model === value ? '' : value;
  if (key === 'tag') tag = tag === value ? '' : value;
  if (key === 'lang') lang = lang === value ? '' : value;
  chips();
  render();
  const active = $(`#library [data-${key}][aria-pressed="true"]`);
  if (active) {
    const row = active.parentElement;
    row.scrollLeft +=
      active.getBoundingClientRect().left -
      row.getBoundingClientRect().left -
      (row.clientWidth - active.offsetWidth) / 2;
  }
}
function setPanel(show) {
  $('#filters').hidden = !show;
  $('#filter').setAttribute('aria-expanded', show);
}
function reset() {
  model = tag = lang = '';
  $('#chips').scrollLeft = $('#genres').scrollLeft = 0;
  $('#search').value = '';
  $('#linked').checked = false;
  $$('select').forEach((s) => (s.selectedIndex = 0));
  chips();
  render();
}
function selectedGames() {
  if (shelf.genre) return picks.filter((g) => g.tags.includes(shelf.genre));
  if (shelf.id === 'originals') return games.filter((g) => g.engine || g.launch === 'frame');
  if (shelf.id === 'recent') return [...games].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 24);
  if (shelf.games) return shelf.games.map((id) => entries.get(id));
  return picks;
}
function route() {
  shelf = topics.find((t) => location.hash === '#' + t.id) || topics[0];
  tab = location.hash === '#prompts' ? 'prompts' : location.hash === '#favorites' ? 'favorites' : 'games';
  const game = tab === 'games',
    pr = tab === 'prompts';
  const originals = game && shelf.id === 'originals';
  const home = game && shelf.id === 'catalog';
  const name = game
    ? home
      ? '游戏大厅'
      : originals
        ? '站内可玩'
        : shelf.title
    : pr
      ? 'Prompt 库'
      : '我的收藏';
  document.title = `${name} · 幻湾 Arcade`;
  $('#topics').hidden = !game;
  $('#topics').scrollLeft = 0;
  $$('#topics a').forEach((a) => {
    if (a.hash === `#${shelf.id}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $$('header nav a').forEach((a) => {
    if (a.dataset.tab === (originals ? 'originals' : tab)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  $('#spotlight').hidden = !home || !features.length;
  document.body.classList.toggle('own', originals);
  $('.view').hidden = !game;
  $('#grid').classList.toggle(
    'list',
    game && !originals && $('#list-view').getAttribute('aria-pressed') === 'true',
  );
  document.body.dataset.tab = tab;
  $('#hero').hidden = !home;
  $('#section-name').textContent = home ? '游戏目录' : name;
  $('#section-icon').innerHTML = icon(game ? 'grid' : pr ? 'code' : 'heart');
  $('#search').placeholder = game ? '搜索游戏、作者、标签…' : pr ? '搜索提示词、主题、作者…' : '搜索收藏…';
  $('#note').hidden = game && !originals && shelf.id !== 'recent';
  $('#note').textContent = originals
    ? '精选站内游戏和投稿作品。标有「联网运行」的游戏由原站提供，其他游戏直接在本站运行。'
    : game
      ? '按收录日期选出最近 24 个入口，不代表作品发布日期。'
      : pr
        ? '幻湾独立编写的创作练习。原创实战可边玩边学；其他参考主题不代表原作者的提示词原文。'
        : '仅保存在当前浏览器，清除网站数据会移除收藏。';
  $('#collection').parentElement.hidden = $('#with-prompts').hidden = !game;
  $('#source-box').hidden = $('#kind-box').hidden = game;
  $('dialog').close();
  const currentTopic = $('#topics [aria-current]');
  if (game && currentTopic)
    $('#topics').scrollLeft = Math.max(0, currentTopic.offsetLeft - $('#topics').offsetLeft - 50);
  setPanel(false);
  reset();
  if (home) slide(0);
  else clearTimeout(timer);
  if (location.hash === '#catalog') browse();
  else scrollTo(0, 0);
}
function filterList() {
  let arr =
    tab === 'games'
      ? selectedGames()
      : tab === 'prompts'
        ? prompts
        : [...saved].reverse().map((id) => entries.get(id));
  const q = $('#search').value.toLowerCase().trim();
  arr = arr.filter((g) => {
    if (model && model !== g.model) return false;
    if (
      q &&
      ![
        g.title,
        g.tags?.includes('RPG') ? '角色扮演' : '',
        g.id,
        g.author,
        g.model,
        g.note,
        g.kind,
        ...(g.tags || []),
        g.topic,
        g.text,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
      return false;
    if (isPrompt(g))
      return (
        (!lang || lang === g.language) &&
        (!$('#source').value || $('#source').value === g.url) &&
        (!$('#kind').value || $('#kind').value === g.kind)
      );
    return (
      !lang &&
      !$('#source').value &&
      !$('#kind').value &&
      (!tag || g.tags.includes(tag)) &&
      (!$('#linked').checked || linkedPrompts(g).length) &&
      (!$('#collection').value || +$('#collection').value === g.collection)
    );
  });
  if ($('#order').value === 'az') arr.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
  if ($('#order').value === 'new') arr.sort((a, b) => b.added.localeCompare(a.added));
  return arr;
}
function guestLink(g, cls) {
  if (g.launch === 'external') return external(g.url, '原站玩', cls);
  if (g.engine === 'xiangqi' && cls === 'primary') {
    return playLink(g, cls) + '<a href="./games/hw-xiangqi.html?engine=local#/play?mode=ai">轻量对弈 · 免下载权重</a>';
  }
  return playLink(g, cls);
}
function gameCard(g) {
  const linked = linkedPrompts(g).length;
  const label = /下载/.test(g.status) ? '下载说明' : '前往作品';
  const action = g.engine || g.launch
    ? guestLink(g, 'visit')
    : /下载/.test(g.status)
      ? `<button class="visit" data-open="${g.id}">${label}</button>`
      : external(g.url, label, 'visit');
  return `<article class="card game">
    <button data-open="${g.id}" class="open" aria-label="查看 ${esc(g.title)}">${image(g)}${g.engine || g.launch ? `<span class="inhouse">${g.engine ? icon('play') + ' 站内可玩' : esc(g.status.split(' · ')[0])}</span>` : ''}</button>${heart(g)}
    <div class="body">
      <div class="byline"><span>${icon('user')}<span>${esc(g.author || '未标注作者')}</span></span>${linked ? `<button class="practice" data-open="${g.id}">${icon('code')} Prompt · ${linked}</button>` : ''}</div>
      <h3>${internal(g.id, esc(title(g)))}</h3>
      <p>${esc(g.note || description(g))}</p>
      <div class="tags">${g.tags
        .slice(0, 3)
        .map((t) =>
          shelf.id === 'originals'
            ? `<span>${esc(t)}</span>`
            : `<button data-tag="${esc(t)}">${esc(t)}</button>`,
        )
        .join('')}${action}</div>
    </div></article>`;
}
const block = (g) => `<pre class="loaded">${esc(g.text)}</pre>`;
const copyButton = (g) => `<button data-copy="${g.id}" class="copy">${icon('copy')}复制</button>`;
function promptCard(g) {
  return `<article class="card prompt"><div class="meta">${esc(short(g.model))} · ${languages[g.language]} · ${esc(g.kind)}</div>${heart(g)}<h3><button class="open" data-open="${g.id}">${esc(g.title)}</button></h3><p>${original(g) ? '幻湾原创 · ' + esc(g.topic) : '幻湾练习 · 参考：' + esc(g.author)}</p>${block(g)}<div class="row"><button class="primary" data-open="${g.id}">查看全文 ${icon('right')}</button>${copyButton(g)}${promptLink(g)}</div></article>`;
}
function render(append = false) {
  if (!append) {
    results = filterList();
    limit = 16;
    $('#grid').replaceChildren();
  }
  const rows = results.slice(append ? limit - 16 : 0, limit);
  $('#grid').insertAdjacentHTML(
    'beforeend',
    rows.map((g) => (isPrompt(g) ? promptCard(g) : gameCard(g))).join(''),
  );
  const n = results.length;
  $('#count').textContent = n;
  $('#empty').hidden = !!n;
  $('#pager').hidden = !n;
  const noStars = tab === 'favorites' && !saved.size;
  $('#empty h3').textContent = noStars ? '还没有收藏，去游戏大厅看看吧' : '没有找到匹配的内容';
  $('#empty button').textContent = noStars ? '探索游戏' : '重置筛选';
  $('#more').hidden = limit >= n;
  $('#progress').textContent = `已显示 ${Math.min(n, limit)} / ${n}`;
  $('#filter').classList.toggle(
    'selected',
    !!($('#collection').value || $('#source').value || $('#kind').value || $('#linked').checked),
  );
  updateStars();
}
function detail(g) {
  const pr = isPrompt(g),
    linked = pr ? [] : linkedPrompts(g);
  $('#detail').innerHTML =
    `${pr ? '' : image(g)}<div class="content"><div class="meta">${esc(g.model)} · ${pr ? languages[g.language] + ' · 幻湾练习' : '合集 ' + g.collection}</div><h2 id="detail-title">${esc(g.title)}</h2><p>${pr && !original(g) ? '参考作者：' : ''}${esc(g.author || '未标注作者')} · ${g.added} 收录</p>${pr ? block(g) + `<p>参考主题：${esc(g.topic)}。上方为独立练习，并非原帖逐字摘录。</p>` : `<p>${esc(g.note)}</p>`}${g.evidence ? `<p>制作说明：${esc(g.evidence)}</p>` : ''}${pr ? '' : `<p>收录时状态：${esc(g.status)}</p>`}<div class="row">${pr ? copyButton(g) : g.engine || g.launch ? guestLink(g, 'primary') : external(g.url, /下载/.test(g.status) ? '前往下载来源' : '前往作品', 'primary')}${g.alternate ? external(g.alternate, '备用入口') : ''}${heart(g)}${pr ? promptLink(g) : external(g.source, g.engine === 'xiangqi' ? '经典版代码' : g.engine ? '查看代码' : '来源')}${pr ? (!original(g) && g.gameId ? internal(g.gameId, '关联作品') : '') : !g.engine && (!g.launch || g.launch === 'external') ? internal(g.id, '详情页') : ''}</div>${linked.length ? `<h3>相关 Prompt · ${linked.length}</h3>` + linked.map((p) => `<button class="related" data-open="${p.id}">${esc(p.title)} ${icon('right')}</button>`).join('') : ''}</div>`;
  updateStars();
  if (!$('dialog').open) $('dialog').showModal();
  $('dialog').scrollTop = 0;
}
let current = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  timer;
function schedule() {
  clearTimeout(timer);
  if (
    !paused &&
    !$('#spotlight').hidden &&
    !document.hidden &&
    !$('dialog').open &&
    !$('#spot').matches(':hover, :focus-within')
  )
    timer = setTimeout(() => slide(current + 1), 10000);
}
function slide(index) {
  if (!features.length) return;
  current = (index + features.length) % features.length;
  $('#spot').scrollLeft = 0;
  $('#spot').innerHTML = [0, 1, 2]
    .slice(0, features.length)
    .map((offset) => {
      const pos = (current + offset) % features.length;
      const { game: g, caption } = features[pos];
      return `<article class="pick"><button class="pick-hit" data-open="${g.id}">
    <img data-cover="${g.id}" src="${poster(g)}" alt="${artLabel(g)}">
    <span class="serial">0${pos + 1} <i></i> ${esc(g.tags[0])}</span>
    <span class="caption"><strong>${esc(title(g))}</strong>${esc(caption)}</span>
    <span class="enter">${icon('right')}</span></button></article>`;
    })
    .join('');
  $$('#dots button').forEach((b, i) => b.setAttribute('aria-pressed', i === current));
  schedule();
}
$('#dots').innerHTML = features
  .map((f, i) => `<button data-slide="${i}" aria-label="${esc(title(f.game))}"></button>`)
  .join('');
function pauseLabel() {
  $('#pause').innerHTML = icon(paused ? 'play' : 'pause');
  $('#pause').setAttribute('aria-label', paused ? '播放轮播' : '暂停轮播');
}
pauseLabel();
$('#pause').onclick = () => {
  paused = !paused;
  pauseLabel();
  schedule();
};
$('#next').onclick = () => slide(current + 1);
$('#prev').onclick = () => slide(current - 1);
document.addEventListener('visibilitychange', schedule);
$('#spot').onmouseenter = () => clearTimeout(timer);
$('#spot').onmouseleave = schedule;
$('#spot').addEventListener('focusin', () => clearTimeout(timer));
$('#spot').addEventListener('focusout', () => requestAnimationFrame(schedule));
let swipe;
$('#spot').ontouchstart = (e) => {
  swipe = e.touches[0];
};
$('#spot').ontouchend = (e) => {
  const end = e.changedTouches[0],
    dx = swipe.clientX - end.clientX;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(swipe.clientY - end.clientY))
    slide(current + Math.sign(dx));
};
function browse() {
  $('#library').scrollIntoView();
}
$('#browse').onclick = () => {
  browse();
  $('#library').focus({ preventScroll: true });
};
for (const link of $$('header a[href^="#"]'))
  link.addEventListener('click', () => {
    if (location.hash === link.hash) scrollTo(0, 0);
  });
for (const button of $$('.view button'))
  button.onclick = () => {
    $('#grid').classList.toggle('list', button.id === 'list-view');
    $$('.view button').forEach((b) => b.setAttribute('aria-pressed', b === button));
  };
$('#random').onclick = () => {
  const pool = (tab === 'games' ? results : games).filter(
    (g) => !/下载|源码|合集|工具|商店|介绍页/.test(g.status),
  );
  if (pool.length) detail(pool[Math.floor(Math.random() * pool.length)]);
  else toast('当前筛选下没有可随机打开的作品');
};
$('#close').onclick = () => $('dialog').close();
$('dialog').onclose = () => {
  document.body.append($('#toast'));
  schedule();
};
$('dialog').onclick = (e) => {
  if (e.target === $('dialog')) $('dialog').close();
};
$('#search').oninput = () => render();
$$('select, #linked').forEach((s) => (s.onchange = () => render()));
$('#reset').onclick = reset;
$('#empty button').onclick = () => (tab === 'favorites' && !saved.size ? (location.hash = 'games') : reset());
$('#filter').onclick = () => setPanel($('#filters').hidden);
$('#more').onclick = () => {
  limit += 16;
  render(true);
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) {
    const card = e.target.closest('.card');
    if (card && !e.target.closest('a') && !window.getSelection().toString())
      detail(entries.get(card.querySelector('[data-open]').dataset.open));
    return;
  }
  const d = b.dataset;
  if (d.save) save(d.save);
  if (d.open) {
    detail(entries.get(d.open));
    if (b.classList.contains('practice')) {
      $('.related').focus();
      $('#detail h3').scrollIntoView({ block: 'start' });
    }
  }
  if (d.copy) copy(entries.get(d.copy));
  if (d.slide !== undefined) slide(+d.slide);
  for (const key of ['model', 'tag', 'lang'])
    if (d[key] !== undefined) {
      if (key === 'tag' && tab !== 'games') {
        $('#search').value = d.tag;
        render();
        $('#library').scrollIntoView();
        return;
      }
      changeFilter(key, d[key]);
      if (b.closest('.tags')) $('#library').scrollIntoView();
    }
});
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !document.body.classList.contains('own') &&
    !$('dialog').open &&
    !e.ctrlKey &&
    !e.metaKey &&
    e.target.tagName !== 'INPUT'
  ) {
    e.preventDefault();
    browse();
    $('#search').focus({ preventScroll: true });
  }
});
window.addEventListener('hashchange', route);

route();
