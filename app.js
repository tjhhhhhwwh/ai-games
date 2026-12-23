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
const { games, prompts, version } = catalog;
const entries = new Map([...games, ...prompts].map((g) => [g.id, g]));
const repository = 'momozi1996/awesome-gpt-6.3-astra-games';
const hosts = [
  `https://raw.githubusercontent.com/${repository}/${version}/`,
  `https://cdn.jsdelivr.net/gh/${repository}@${version}/`,
];
const files = ['02-GPT-6.3-Astra', '02-GPT-Ada', '02-Opus-5.6'].map((f) => `${f}-提示词.md`);
const models = ['GPT-6.3 Astra', 'GPT-Ada', 'Claude Opus 5.6'];
const short = (s) => s.replace('Claude ', '');
const isPrompt = (g) => g.file !== undefined;
const norm = (url) => (url || '').replace(/\/$/, '');
const title = (g) => g.title.split('（')[0] || g.title;
const description = (g) => g.title.match(/（(.+)）$/)?.[1] || g.note;
const accessible = (g) => /可玩$|可访问/.test(g.status) && !/未确认|失败/.test(g.status);
const featured = ['c1-002', 'c1-007', 'c6-003', 'c1-003'].map((id) => entries.get(id));
const picks = [...featured, ...games.filter((g) => !featured.includes(g))];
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
  if (tab === 'favorites') render();
}
const heart = (g) => `<button class="heart" data-save="${g.id}">${icon('heart')}</button>`;
// Only request remote screenshots provided by the upstream catalog. Always keep an illustrated fallback.
function image(g, priority = false) {
  return `<div class="cover"><img class="fallback" src="${poster(g)}" alt="">${g.cover ? `<img class="shot" alt="${esc(title(g))}" loading="${priority ? 'eager' : 'lazy'}" referrerpolicy="no-referrer" src="${hosts[0]}assets/screenshots/${g.id}.jpg">` : ''}</div>`;
}
document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (!img.classList?.contains('shot')) return;
    if (img.src.startsWith(hosts[0])) img.src = img.src.replace(hosts[0], hosts[1]);
    else img.remove();
  },
  true,
);
document.addEventListener(
  'load',
  (e) => {
    if (e.target.classList?.contains('shot')) e.target.classList.add('ready');
  },
  true,
);
// The snapshot contains the index only. Read public text blocks from their pinned sources when needed.
const textCache = new Map(),
  pending = new Map();
async function fetchFile(file) {
  const path = files[file];
  const sources = [
    { url: hosts[0] + path, delay: 4500 },
    { url: hosts[1] + path, delay: 6000 },
    {
      url: `https://api.github.com/repos/${repository}/contents/${path}?ref=${version}`,
      headers: { Accept: 'application/vnd.github.raw+json' },
      delay: 9500,
    },
  ];
  for (const { url, delay, headers } of sources) {
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), delay);
    try {
      const r = await fetch(url, { headers, signal: request.signal, referrerPolicy: 'no-referrer' });
      if (!r.ok) continue;
      const blocks = [...(await r.text()).matchAll(/^```text\r?\n([\s\S]*?)\r?\n```\s*$/gm)];
      const group = prompts.filter((p) => p.file === file);
      if (blocks.length !== group.length) continue;
      group.forEach((p) => textCache.set(p.id, blocks[p.index][1]));
      return;
    } catch {
      // Network or decoding failure: try the same pinned file on the next host.
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error('source unavailable');
}
function ensure(file) {
  if (!pending.has(file))
    pending.set(
      file,
      fetchFile(file).catch((err) => {
        pending.delete(file);
        throw err;
      }),
    );
  return pending.get(file);
}
function displayText() {
  $$('pre[data-text]').forEach((el) => {
    if (!el.isConnected) return;
    const g = entries.get(el.dataset.text),
      txt = textCache.get(g.id);
    if (txt) {
      el.textContent = el.closest('dialog') ? txt : txt.slice(0, 320);
      el.classList.add('loaded');
    } else if (!pending.has(g.file))
      el.innerHTML = `读取失败。<button data-retry="${g.file}">重试</button> · ${external(`https://github.com/${repository}/blob/${version}/${files[g.file]}#${g.id.split('-').slice(1).join('-')}`, '查看源文件')}`;
  });
}
function loadTexts(file) {
  if (pending.has(file)) {
    displayText();
    return;
  }
  ensure(file)
    .then(() => {
      displayText();
      if (tab !== 'games' && $('#search').value.trim()) render();
    })
    .catch(displayText);
}
async function copy(g) {
  try {
    await ensure(g.file);
  } catch {
    return toast('暂时无法读取原文，请重试或查看来源');
  }
  const text = textCache.get(g.id);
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
      return toast('请选中原文手动复制');
    }
  }
  toast('已复制完整收录文本');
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
  Array.from({ length: 21 }, (_, i) => i + 1),
  '全部合集',
  (v) => '合集 ' + String(v).padStart(2, '0'),
);
$('#source').innerHTML = options([...new Set(prompts.map((p) => p.url))], '全部来源', (url) => {
  let p = prompts.find((p) => p.url === url);
  return `${p.author} · ${p.title.slice(0, 20)}`;
});
$('#kind').innerHTML = options([...new Set(prompts.map((p) => p.kind))], '全部类型');
const tags = ['3D', '探索', '模拟', '竞速', '射击', '休闲', '解谜', '动作', 'RPG', '像素'];
const languages = { zh: '中文', en: '英文', ja: '日文', hu: '匈牙利文' };
function chips() {
  const chip = (kind, v, label, selected) =>
    `<button data-${kind}="${v}" aria-pressed="${v === selected}">${label}</button>`;
  $('#chips').innerHTML =
    chip('model', '', '全部模型', model) +
    models.map((m) => chip('model', m, short(m), model)).join('') +
    '<span></span>' +
    (tab === 'games'
      ? (tag && !tags.includes(tag) ? [tag, ...tags] : tags).map((t) => chip('tag', esc(t), esc(t), esc(tag)))
      : Object.entries(languages).map(([l, t]) => chip('lang', l, t, lang))
    ).join('');
}
function changeFilter(key, value) {
  if (key === 'model') model = model === value ? '' : value;
  if (key === 'tag') tag = tag === value ? '' : value;
  if (key === 'lang') lang = lang === value ? '' : value;
  chips();
  render();
}
function setPanel(show) {
  $('#filters').hidden = !show;
  $('#filter').setAttribute('aria-expanded', show);
}
function reset() {
  model = tag = lang = '';
  $('#search').value = '';
  $('#available').checked = false;
  $$('select').forEach((s) => (s.selectedIndex = 0));
  chips();
  render();
}
function route() {
  tab = location.hash === '#prompts' ? 'prompts' : location.hash === '#favorites' ? 'favorites' : 'games';
  const game = tab === 'games',
    pr = tab === 'prompts';
  const name = game ? '游戏大厅' : pr ? 'Prompt 库' : '我的收藏';
  document.title = `${name} · 蓝屿 Arcade`;
  $$('nav a').forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#chips').scrollLeft = 0;
  $('#hero').hidden = !game;
  $('#section-name').textContent = name;
  $('#section-icon').innerHTML = icon(game ? 'grid' : pr ? 'code' : 'heart');
  $('#search').placeholder = game ? '搜索游戏、作者、标签…' : pr ? '搜索提示词、主题、作者…' : '搜索收藏…';
  $('#note').hidden = game;
  $('#note').textContent = pr
    ? '按来源收录的公开指令，含多轮、节选及工作流。点击卡片查看全文与出处。'
    : '仅保存在当前浏览器，清除网站数据会移除收藏。';
  $('#collection').parentElement.hidden = $('#access').hidden = !game;
  $('#source-box').hidden = $('#kind-box').hidden = game;
  $('dialog').close();
  setPanel(false);
  reset();
  slide(0);
  scrollTo(0, 0);
  if (pr) files.forEach((_, i) => loadTexts(i));
}
function filterList() {
  let arr =
    tab === 'games' ? picks : tab === 'prompts' ? prompts : [...saved].reverse().map((id) => entries.get(id));
  const q = $('#search').value.toLowerCase().trim();
  arr = arr.filter((g) => {
    if (model && model !== g.model) return false;
    if (
      q &&
      ![g.title, g.id, g.author, g.model, g.note, g.kind, ...(g.tags || []), textCache.get(g.id)]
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
      (!$('#available').checked || accessible(g)) &&
      (!$('#collection').value || +$('#collection').value === g.collection)
    );
  });
  if ($('#order').value === 'az') arr.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
  if ($('#order').value === 'new') arr.sort((a, b) => b.added.localeCompare(a.added));
  return arr;
}
function gameCard(g) {
  return `<article class="card game"><button data-open="${g.id}" class="open" aria-label="查看 ${esc(g.title)}">${image(g)}<span class="badge">${icon('spark')}${short(g.model)}</span></button>${heart(g)}<div class="body"><h3><button data-open="${g.id}">${esc(title(g))}</button></h3><p>${esc(description(g))}</p><div class="tags">${g.tags
    .slice(0, 3)
    .map((t) => `<button data-tag="${esc(t)}">${esc(t)}</button>`)
    .join(
      '',
    )}${/下载/.test(g.status) ? `<button class="visit" data-open="${g.id}">下载说明</button>` : external(g.url, accessible(g) ? '前往' : '查看', 'visit')}</div></div></article>`;
}
const block = (g) => `<pre data-text="${g.id}">正在读取公开原文…</pre>`;
const copyButton = (g) => `<button data-copy="${g.id}" class="copy">${icon('copy')}复制</button>`;
function promptCard(g) {
  return `<article class="card prompt"><div class="meta">${short(g.model)} · ${languages[g.language]} · ${esc(g.kind)}</div>${heart(g)}<h3><button class="open" data-open="${g.id}">${esc(g.title)}</button></h3><p>${esc(g.author)} · ${esc(g.prompt_completeness)}</p>${block(g)}<div class="row"><button class="primary" data-open="${g.id}">查看全文 ${icon('right')}</button>${copyButton(g)}${external(g.url, '原文', 'visit')}</div></article>`;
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
    !!($('#collection').value || $('#source').value || $('#kind').value || $('#available').checked),
  );
  updateStars();
  [...new Set(rows.filter(isPrompt).map((p) => p.file))].forEach(loadTexts);
  displayText();
}
function detail(g) {
  const pr = isPrompt(g),
    linked = pr ? [] : prompts.filter((p) => norm(p.game_url) === norm(g.url));
  $('#detail').innerHTML =
    `${pr ? '' : image(g, true)}<div class="content"><div class="meta">${esc(g.model)} · ${pr ? languages[g.language] + ' · ' + esc(g.prompt_completeness) : '合集 ' + g.collection}</div><h2 id="detail-title">${esc(g.title)}</h2><p>${esc(g.author || '未标注作者')} · ${g.added} 收录</p>${pr ? block(g) : ''}<p>${esc(g.note)}</p>${pr ? '' : `<p>收录时状态：${esc(g.status)}</p>`}<div class="row">${pr ? copyButton(g) : external(g.url, /下载/.test(g.status) ? '前往下载来源' : '前往作品', 'primary')}${heart(g)}${external(pr ? g.url : g.source, '来源')}${pr ? external(g.game_url, '相关游戏') : ''}</div>${linked.length ? `<h3>相关 Prompt · ${linked.length}</h3>` + linked.map((p) => `<button class="related" data-open="${p.id}">${esc(p.title)} ${icon('right')}</button>`).join('') : ''}</div>`;
  updateStars();
  if (pr) loadTexts(g.file);
  if (!$('dialog').open) $('dialog').showModal();
  $('dialog').scrollTop = 0;
}
let current = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  timer;
function schedule() {
  clearTimeout(timer);
  if (!paused && tab === 'games' && !document.hidden && !$('dialog').open)
    timer = setTimeout(() => slide(current + 1), current ? 7500 : 18000);
}
function slide(index) {
  current = (index + featured.length + 1) % (featured.length + 1);
  const g = featured[current - 1];
  $('#art').innerHTML = g ? image(g, true) : '';
  $('#feature').innerHTML = g
    ? `<div class="eyebrow">${icon('spark')} 编辑精选 &nbsp; / &nbsp; 0${current}</div><h1>${esc(title(g))}</h1><p>${esc(description(g))} · ${esc(g.author || g.model)}</p><button class="primary" data-open="${g.id}">查看作品 ${icon('right')}</button>`
    : `<div class="eyebrow"><b></b>BLUE ISLE &nbsp; / &nbsp; AI ARCADE</div><h1>探索 <em>AI</em> 游戏世界</h1><p>一条提示词，开启一个新世界。</p><div class="stats">${[
        ['pad', games.length, '游戏入口'],
        ['code', prompts.length, '公开提示词'],
        ['layers', '21', '精选合集'],
      ]
        .map(([i, n, t]) => `<span>${icon(i)}<strong>${n}</strong>${t}</span>`)
        .join('')}</div>`;
  $('#dots').innerHTML = Array.from(
    { length: 5 },
    (_, i) =>
      `<button data-slide="${i}" aria-label="第 ${i + 1} 张" aria-pressed="${i === current}"></button>`,
  ).join('');
  $('#pause').innerHTML = icon(paused ? 'play' : 'pause');
  $('#pause').setAttribute('aria-label', paused ? '播放轮播' : '暂停轮播');
  schedule();
}
$('#pause').onclick = () => {
  paused = !paused;
  slide(current);
};
$('#next').onclick = () => slide(current + 1);
$('#prev').onclick = () => slide(current - 1);
document.addEventListener('visibilitychange', schedule);
$('#hero').onmouseenter = () => clearTimeout(timer);
$('#hero').onmouseleave = schedule;
$('#random').onclick = () => {
  const pool = (tab === 'games' ? results : games).filter(
    (g) => accessible(g) && !/下载|源码|合集|工具|商店|介绍页/.test(g.status),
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
$$('select, #available').forEach((s) => (s.onchange = () => render()));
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
  if (d.open) detail(entries.get(d.open));
  if (d.copy) copy(entries.get(d.copy));
  if (d.slide !== undefined) slide(+d.slide);
  if (d.retry !== undefined) loadTexts(+d.retry);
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
  if (e.key === '/' && !$('dialog').open && !e.ctrlKey && !e.metaKey && e.target.tagName !== 'INPUT') {
    e.preventDefault();
    $('#search').focus();
  }
});
window.addEventListener('hashchange', route);
landscape($('#sky'));
route();
