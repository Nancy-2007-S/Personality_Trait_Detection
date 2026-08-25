/* ============================================================
   InsightEngine — analyze.js
   ============================================================ */

const stateInput = document.getElementById('state-input');
const stateAnalyzing = document.getElementById('state-analyzing');
const stateResults = document.getElementById('state-results');
const inputText = document.getElementById('inputText');
const wc = document.getElementById('wc');

function showState(name) {
  stateInput.style.display = name === 'input' ? '' : 'none';
  stateAnalyzing.style.display = name === 'analyzing' ? '' : 'none';
  stateResults.style.display = name === 'results' ? '' : 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

inputText.addEventListener('input', () => {
  const t = inputText.value.trim();
  wc.textContent = t.length ? t.split(/\s+/).length : 0;
});

document.getElementById('btnClear').addEventListener('click', () => {
  inputText.value = '';
  wc.textContent = '0';
  inputText.focus();
});

document.getElementById('btnDemo').addEventListener('click', () => {
  inputText.value = "I've been thinking a lot about how systems fit together lately. When my team debates a plan, I usually hang back and turn it over privately before saying anything, and I only speak up once I'm fairly certain the reasoning holds. I'd rather have one solid conversation with a close friend than a party full of small talk. That said, I care a lot about how people feel about a decision, not just whether it's efficient.";
  inputText.dispatchEvent(new Event('input'));
});

document.getElementById('btnPaste').addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    inputText.value = text;
    inputText.dispatchEvent(new Event('input'));
  } catch (e) {
    alert('Clipboard access was blocked by the browser. Paste manually into the box (Ctrl/Cmd+V) instead.');
  }
});

document.getElementById('btnAnalyze').addEventListener('click', async () => {
  const text = inputText.value.trim();
  if (text.length < 20) {
    alert('Please enter at least a short paragraph (20+ characters) for a meaningful result.');
    return;
  }
  showState('analyzing');
  document.getElementById('statWords').textContent = text.split(/\s+/).length;
  try {
    await InsightModel.load();
  } catch (e) {
    alert('Could not load the model data. If you opened this file directly (file://), run a local server — see README.md.');
    showState('input');
    return;
  }
  animateProgress(() => runPrediction(text));
});

document.getElementById('btnAgain').addEventListener('click', () => showState('input'));

function animateProgress(done) {
  let p1 = 0, p2 = 0;
  const bar1 = document.getElementById('bar1'), bar2 = document.getElementById('bar2');
  const lbl1 = document.getElementById('p1'), lbl2 = document.getElementById('p2');
  const iv = setInterval(() => {
    p1 = Math.min(100, p1 + 16);
    lbl1.textContent = p1 + '%';
    bar1.style.width = p1 + '%';
    if (p1 >= 100) {
      p2 = Math.min(100, p2 + 20);
      lbl2.textContent = p2 + '%';
      bar2.style.width = p2 + '%';
    }
    if (p1 >= 100 && p2 >= 100) {
      clearInterval(iv);
      setTimeout(done, 250);
    }
  }, 90);
}

const TRAIT_PLAIN = {
  I: { word: 'reserved', full: 'Introverted — recharges through solitude, thinks before speaking' },
  E: { word: 'outgoing', full: 'Extroverted — energized by people, thinks out loud' },
  S: { word: 'practical', full: 'Sensing — focused on concrete facts and details' },
  N: { word: 'idea-driven', full: 'Intuitive — focused on patterns, possibilities, and abstractions' },
  T: { word: 'logic-led', full: 'Thinking — decisions weighted toward logic and consistency' },
  F: { word: 'values-led', full: 'Feeling — decisions weighted toward people and values' },
  J: { word: 'structured', full: 'Judging — prefers plans and closure over open-endedness' },
  P: { word: 'flexible', full: 'Perceiving — prefers staying open and adapting as things unfold' },
};

function runPrediction(text) {
  const { results, matches } = InsightModel.predict(text);
  document.getElementById('statMatches').textContent = matches;

  const order = ['I_E', 'S_N', 'T_F', 'J_P'];
  const letters = { I_E: ['I', 'E'], S_N: ['S', 'N'], T_F: ['T', 'F'], J_P: ['J', 'P'] };
  let typeStr = '';
  const chosenLetters = [];
  const container = document.getElementById('traitResults');
  container.innerHTML = '';

  order.forEach(trait => {
    const r = results[trait];
    const posPct = Math.round(r.p * 100);
    const isPos = r.p >= 0.5;
    const label = isPos ? r.positive_label_meaning : r.negative_label_meaning;
    const confidence = isPos ? posPct : (100 - posPct);
    const letter = isPos ? letters[trait][1] : letters[trait][0];
    typeStr += letter;
    chosenLetters.push(letter);

    const div = document.createElement('div');
    div.className = 'trait-result';
    div.innerHTML = `
      <div class="row"><span class="name">${letter} — ${label}</span><span class="pct">${confidence}% leaning</span></div>
      <div class="trait-bar"><div class="trait-bar-fill" data-width="${confidence}"></div></div>
      <div class="trait-desc">${TRAIT_PLAIN[letter].full} · model's measured balanced accuracy: <b>${Math.round(r.balanced_accuracy * 100)}%</b></div>
    `;
    container.appendChild(div);
  });

  document.getElementById('resultType').textContent = typeStr;

  // Plain-language summary sentence — this is the part that was missing before:
  // most people don't know what "ISTJ" means, so spell it out in words.
  const words = chosenLetters.map(l => TRAIT_PLAIN[l].word);
  const summary = `This writing leans ${words[0]}, ${words[1]}, ${words[2]}, and ${words[3]}.`;
  document.getElementById('resultSummary').textContent = summary;

  showState('results');

  requestAnimationFrame(() => {
    document.querySelectorAll('.trait-bar-fill[data-width]').forEach(el => {
      el.style.width = el.getAttribute('data-width') + '%';
    });
  });

  InsightStore.add({
    type: typeStr,
    snippet: text.slice(0, 90) + (text.length > 90 ? '…' : ''),
    results: order.map(t => ({ trait: t, p: results[t].p, accuracy: results[t].balanced_accuracy })),
  });
}
