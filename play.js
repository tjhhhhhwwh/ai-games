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
