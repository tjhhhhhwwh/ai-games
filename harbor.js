'use strict';
// Read-only UI. No credentials, OAuth callback, writes or privileged API access here.
const $ = (s) => document.querySelector(s);
const labels = {
  online: '已上架',
  pending: '待审核',
  offline: '已下线',
  off: '下线',
  on: '恢复',
  approve: '通过',
  reject: '拒绝',
};
let data,
  view = 'online',
  limit = 30;
const element = (tag, text) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  return el;
};
function button(row, action, g) {
  const el = element('button', labels[action]);
  el.dataset.action = action;
  el.onclick = () => {
    $('#title').textContent = `${labels[action]} · ${g.title || g.id}`;
    $('#hint').textContent = {
      off: '从网站撤下作品及关联练习，保留恢复记录。',
      on: '重新展示该作品及其关联内容。',
      approve: '请先查看仓库。确认后将重新检测并发布该版本。',
      reject: '该仓库将不再自动收录。',
    }[action];
    $('#command').value = [action, g.id, g.rev].filter(Boolean).join(' ');
    $('#copy').textContent = '复制指令';
    $('dialog').showModal();
  };
  row.append(el);
}
function render() {
  if (!data) return;
  const q = $('#search').value.trim().toLowerCase();
  const list = data[view].filter((g) =>
    [g.id, g.title, g.author, g.url, g.source, ...(g.reasons || [])].join(' ').toLowerCase().includes(q),
  );
  const rows = $('#rows');
  rows.replaceChildren();
  for (const el of document.querySelectorAll('[data-view]')) {
    const k = el.dataset.view;
    el.setAttribute('aria-pressed', String(view === k));
    el.textContent = `${labels[k]} ${data[k].length}`;
  }
  $('#info').textContent =
    `${list.length} 条${view === 'pending' ? ' · 规则命中不代表违规，请先查看仓库再决定。' : ' · 状态来自主分支，发布进度请查看运行记录。'}`;
  for (const g of list.slice(0, limit)) {
    const row = element('article'),
      info = element('div'),
      actions = element('div');
    actions.className = 'actions';
    info.append(
      element('b', g.title || g.id),
      element('small', g.reasons ? g.reasons.join(' · ') : `${g.author || '未署名'} · ${g.id}`),
    );
    if (g.source || view === 'online') {
      const a = element('a', view === 'online' ? '详情 ↗' : '仓库 ↗');
      a.href = view === 'online' ? `./games/${g.id}.html` : g.source;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      actions.append(a);
    }
    if (view === 'pending') {
      if (g.source) button(actions, 'approve', g);
      button(actions, 'reject', g);
    } else button(actions, view === 'online' ? 'off' : 'on', g);
    row.append(info, actions);
    rows.append(row);
  }
  $('#more').hidden = list.length <= limit;
}
async function get(path, raw = false) {
  const response = await fetch('https://api.github.com/' + path, {
    cache: 'no-store',
    credentials: 'omit',
    headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' },
  });
  if (!response.ok) throw Error(response.status);
  return response.json();
}
async function refresh() {
  $('#refresh').disabled = true;
  $('#info').textContent = '正在读取最新目录…';
  try {
    const path = 'repos/tjhhhhhwwh/ai-games/contents/data/';
    const [games, state] = await Promise.all(
      ['games', 'moderation'].map((file) => get(path + file + '.json?ref=main', true)),
    );
    const offline = new Set(state.offline);
    data = {
      online: games.filter((g) => !offline.has(g.id)).reverse(),
      offline: games.filter((g) => offline.has(g.id)),
      pending: state.pending,
    };
    render();
  } catch {
    $('#info').textContent = '目录读取失败，请稍后刷新。也可以直接使用右上角的 GitHub 工作流。';
  } finally {
    $('#refresh').disabled = false;
  }
}
async function loadPending() {
  for (const g of data?.pending.slice(0, limit) || []) {
    if (view !== 'pending') return;
    if (g.source || !/^ext-gh-\d+$/.test(g.id)) continue;
    try {
      const repo = await get('repositories/' + g.id.slice(7));
      if (`ext-gh-${repo.id}` === g.id && /^[\w.-]+\/[\w.-]+$/.test(repo.full_name)) {
        g.title = repo.full_name;
        g.source = 'https://github.com/' + repo.full_name;
      }
    } catch {
      g.title = `${g.id} · 仓库暂不可用`;
    }
    render();
  }
}
for (const b of document.querySelectorAll('[data-view]'))
  b.onclick = () => {
    view = b.dataset.view;
    $('#search').value = '';
    limit = 30;
    render();
    if (view === 'pending') loadPending();
  };
$('#refresh').onclick = async () => {
  await refresh();
  if (view === 'pending') loadPending();
};
$('#search').oninput = () => {
  limit = 30;
  render();
};
$('#more').onclick = () => {
  limit += 30;
  render();
  if (view === 'pending') loadPending();
};
$('#close').onclick = () => $('dialog').close();
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#command').value);
    $('#copy').textContent = '已复制';
  } catch {
    $('#command').select();
    $('#copy').textContent = '请手动复制';
  }
};
refresh().then(() => {
  if (view === 'pending') loadPending();
});
