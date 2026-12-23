'use strict';
const $ = (s) => document.querySelector(s);
const games = [...catalog.games].reverse();
// No private API requests or credentials. A bookmarked fragment selects the owner's workspace.
const workspace = location.hash.slice(1);
if (/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,80}$/.test(workspace)) {
  const base = 'https://github.com/tjhhhhhwwh/' + workspace;
  $('#desk').href = base + '/blob/main/DESK.md';
  $('#confirm').href = base + '/actions/workflows/studio.yml';
} else {
  $('#desk').textContent = '从我的仓库打开私有工作台 ↗';
}
let limit = 30;
function element(tag, text) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  return el;
}
function render() {
  const q = $('#search').value.trim().toLowerCase();
  const list = games.filter((g) =>
    [g.id, g.title, g.author, g.url, g.source].join(' ').toLowerCase().includes(q),
  );
  $('#rows').replaceChildren();
  $('#info').textContent = `${list.length} 条 · 仅显示已发布的作品`;
  for (const g of list.slice(0, limit)) {
    const row = element('article'),
      info = element('div'),
      actions = element('div');
    info.append(element('b', g.title), element('small', `${g.author || '未署名'} · ${g.id}`));
    const a = element('a', '详情 ↗');
    a.href = `./games/${g.id}.html`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const off = element('button', '下线');
    off.dataset.action = 'off';
    off.onclick = () => {
      $('#title').textContent = `下线 · ${g.title}`;
      $('#command').value = 'off ' + g.id;
      $('#copy').textContent = '复制指令';
      $('dialog').showModal();
    };
    actions.className = 'actions';
    actions.append(a, off);
    row.append(info, actions);
    $('#rows').append(row);
  }
  $('#more').hidden = list.length <= limit;
}
$('#refresh').onclick = () => location.reload();
$('#search').oninput = () => {
  limit = 30;
  render();
};
$('#more').onclick = () => {
  limit += 30;
  render();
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
render();
