/* ============================================================
   InsightEngine — history.js
   ============================================================ */

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' hr ago';
  const d = Math.floor(h / 24);
  return d + ' day' + (d === 1 ? '' : 's') + ' ago';
}

function render() {
  const root = document.getElementById('historyRoot');
  const btnClearAll = document.getElementById('btnClearAll');
  const list = InsightStore.all();

  if (!list.length) {
    root.innerHTML = `
      <div class="history-empty reveal in-view">
        <div class="icon" data-icon="clockEmpty"></div>
        <h3 style="margin-bottom:8px;">No analyses yet</h3>
        <p>Run your first analysis and it'll show up here.</p>
        <a href="analyze.html" class="btn btn-primary" style="margin-top:18px;">Start an analysis →</a>
      </div>`;
    btnClearAll.style.display = 'none';
    applyIcons(root);
    return;
  }

  btnClearAll.style.display = '';
  root.innerHTML = `<div class="history-list"></div>`;
  const listEl = root.querySelector('.history-list');

  list.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item reveal in-view';
    div.innerHTML = `
      <div class="type">${escapeHtml(item.type)}</div>
      <div class="meta">
        <div class="time">${timeAgo(item.ts)}</div>
        <div class="snippet">"${escapeHtml(item.snippet)}"</div>
      </div>
      <button class="del" data-id="${item.id}">Delete</button>
    `;
    listEl.appendChild(div);
  });

  listEl.querySelectorAll('.del').forEach(btn => {
    btn.addEventListener('click', () => {
      InsightStore.remove(btn.getAttribute('data-id'));
      render();
    });
  });
}

document.getElementById('btnClearAll').addEventListener('click', () => {
  if (confirm('Delete all saved history? This cannot be undone.')) {
    InsightStore.clear();
    render();
  }
});

render();
