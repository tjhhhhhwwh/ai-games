'use strict';
for (const button of document.querySelectorAll('details .copy'))
  button.onclick = async () => {
    const block = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(block.textContent);
      button.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '已选中，请手动复制';
    }
  };
const board = document.querySelector('#board');
if (board) startArcade(board.dataset.engine);
function startArcade(mode) {
  const el = (id) => document.getElementById(id);
  const lamps = [
    [0, 4, 7],
    [0, 3, 6, 9, 10, 14],
    [1, 6, 8, 9, 10, 12, 16, 18, 20, 24],
  ];
  // Each route is also a solvability witness. Unused squares are reefs.
  const routes = [
    [0, 1, 2, 3, 7, 11, 15, 14, 13, 12, 8, 9, 5],
    [10, 5, 0, 1, 2, 7, 12, 11, 16, 15, 20, 21, 22, 23, 24, 19, 14, 9, 4, 3, 8],
    [
      30, 24, 18, 12, 6, 0, 1, 2, 8, 7, 13, 19, 20, 21, 15, 9, 3, 4, 5, 11, 17, 16, 22, 23, 29, 35, 34, 33,
      27, 26, 32, 31,
    ],
  ];
  const signals = ['◆', '✦', '☾', '●', '♧', '▲', '≈', '✿'];
  const names = ['晶石', '星光', '月牙', '气泡', '珊瑚', '山峰', '波纹', '花朵'];
  const levels = mode === 'pairs' ? [] : mode === 'lights' ? lamps : routes;
  const cells = () => Array.from(board.children);
  const distance = (a, b) =>
    Math.abs((a % width) - (b % width)) + Math.abs(Math.floor(a / width) - Math.floor(b / width));
  const message = (s) => (el('message').textContent = s);
  let level = 0,
    width,
    solution,
    history,
    state,
    deck,
    opened,
    attempts,
    locked,
    won,
    timer;
  const recordKey = () => `hw:record:${mode}:${level}`;
  function stats() {
    let score, unit;
    if (mode === 'pairs') {
      score = attempts;
      unit = '次';
      el('score').textContent = `${state.filter(Boolean).length / 2} / 8 对 · 尝试 ${score} 次`;
    }
    if (mode === 'lights') {
      score = history.length;
      unit = '步';
      el('score').textContent = `已亮 ${state.filter(Boolean).length} / ${state.length} · ${score} 步`;
    }
    if (mode === 'trail') {
      score = attempts;
      unit = '次撤回';
      el('score').textContent = `到达 ${history.length} / ${solution.length} 港 · 撤回 ${score}`;
    }
    try {
      const prev = localStorage.getItem(recordKey());
      if (won && (prev === null || score < Number(prev))) localStorage.setItem(recordKey(), String(score));
      const best = localStorage.getItem(recordKey());
      el('best').textContent = best === null ? '' : `最佳 ${best} ${unit}`;
    } catch {
      el('best').textContent = '';
    }
    el('undo').disabled = won || history.length <= (mode === 'trail' ? 1 : 0);
    el('hint').disabled = won;
    el('advance').hidden = !won || level + 1 >= levels.length;
  }
  function paint() {
    cells().forEach((b, i) => {
      const name = `第 ${Math.floor(i / width) + 1} 行第 ${(i % width) + 1} 列`;
      let label;
      b.className = '';
      if (mode === 'lights') {
        b.textContent = state[i] ? '✦' : '○';
        b.classList.toggle('lit', state[i]);
        label = state[i] ? '亮' : '暗';
      } else if (mode === 'pairs') {
        const show = state[i] || opened.includes(i);
        b.textContent = show ? signals[deck[i]] : '?';
        b.classList.toggle('matched', state[i]);
        b.classList.toggle('revealed', show);
        label = show ? names[deck[i]] + (state[i] ? '已配对' : '') : '牌背';
      } else {
        const index = history.indexOf(i),
          reef = !solution.includes(i),
          here = i === history.at(-1);
        b.disabled = reef;
        b.textContent = reef ? '▲' : here ? '✦' : index < 0 ? '·' : String(index + 1);
        b.className = reef ? 'rock' : here ? 'here' : index >= 0 ? 'visited' : '';
        label = reef ? '礁石' : here ? '当前位置' : index >= 0 ? '已抵达' : '未抵达';
      }
      b.setAttribute('aria-label', `${name}，${label}`);
    });
    board.classList.toggle('won', won);
    stats();
  }
  function toggle(i) {
    state = state.map((v, j) => (distance(i, j) <= 1 ? !v : v));
  }
  function reset(next = level) {
    clearTimeout(timer);
    level = next;
    attempts = 0;
    locked = won = false;
    history = [];
    opened = [];
    solution = levels[level];
    width = mode === 'pairs' ? 4 : level + (mode === 'lights' ? 3 : 4);
    state = Array(width * width).fill(mode === 'lights');
    if (mode === 'lights') {
      solution.forEach(toggle);
      message('试着让所有灯同时亮起。');
    }
    if (mode === 'trail') {
      history = [solution[0]];
      message('从星标出发，走遍所有港口。');
    }
    if (mode === 'pairs') {
      deck = state.map((_, i) => i % 8);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      message('翻开第一张信号卡。');
    }
    [...el('level').children].forEach((b, i) => b.setAttribute('aria-pressed', i === level));
    board.style.setProperty('--n', width);
    board.replaceChildren();
    state.forEach((_, i) => {
      const b = document.createElement('button');
      b.onclick = () => move(i);
      board.append(b);
    });
    paint();
  }
  function valid(i) {
    return solution.includes(i) && !history.includes(i) && distance(i, history.at(-1)) === 1;
  }
  function move(i) {
    if (won || locked) return;
    if (mode === 'lights') {
      toggle(i);
      history.push(i);
      won = state.every(Boolean);
      message('继续点亮剩余灯盏。');
    } else if (mode === 'pairs') {
      if (state[i] || opened.includes(i)) return;
      opened.push(i);
      if (opened.length === 1) message('再找一张相同的卡。');
      else {
        attempts++;
        const [a, b] = opened;
        if (deck[a] === deck[b]) {
          state[a] = state[b] = true;
          opened = [];
          won = state.every(Boolean);
          message('配对成功！继续寻找。');
        } else {
          locked = true;
          message('信号不同，记住它们的位置。');
          timer = setTimeout(() => {
            locked = false;
            opened = [];
            paint();
          }, 700);
        }
      }
    } else {
      if (!valid(i)) {
        message('只能走到上下左右未抵达的港口。');
        return;
      }
      history.push(i);
      won = history.length === solution.length;
      message(solution.some(valid) ? '选择下一个港口。' : '走进死角了，试试撤回。');
    }
    if (won)
      message(
        level + 1 < levels.length ? '通关！可以挑战下一关了。' : '全部完成！再来一局，挑战自己的记录。',
      );
    paint();
  }
  el('level').hidden = el('hint').hidden = el('undo').hidden = mode === 'pairs';
  levels.forEach((_, i) => {
    const b = document.createElement('button');
    b.textContent = `第 ${i + 1} 关`;
    b.onclick = () => reset(i);
    el('level').append(b);
  });
  el('advance').onclick = () => reset(level + 1);
  el('reset-game').onclick = () => reset();
  el('undo').onclick = () => {
    const i = history.pop();
    if (mode === 'lights') toggle(i);
    else attempts++;
    message('已撤回上一步。');
    paint();
  };
  el('hint').onclick = () => {
    let next;
    if (mode === 'lights') {
      const remaining = new Set(solution);
      for (const i of history)
        if (remaining.has(i)) remaining.delete(i);
        else remaining.add(i);
      next = remaining.values().next().value;
    } else if (history.every((x, i) => x === solution[i])) next = solution[history.length];
    else {
      message('已偏离参考路线。可自行探索，或撤回后再查看提示。');
      return;
    }
    board.children[next].classList.add('hint');
    message(`参考一步：第 ${Math.floor(next / width) + 1} 行第 ${(next % width) + 1} 列。`);
  };
  reset();
}
