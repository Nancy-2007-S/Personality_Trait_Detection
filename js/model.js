/* ============================================================
   InsightEngine — model.js
   Loads the real trained model (data/model_export.json) and runs
   inference entirely client-side. No text ever leaves the browser.
   ============================================================ */

const InsightModel = (() => {
  let MODEL = null;
  let loadPromise = null;

  function load() {
    if (loadPromise) return loadPromise;
    // Set window.INSIGHT_DATA_PATH before including this script if your page
    // lives at a different folder depth. Defaults to root-level (index.html).
    const path = window.INSIGHT_DATA_PATH || 'data/model_export.json';
    loadPromise = fetch(path)
      .then(r => {
        if (!r.ok) throw new Error('model fetch failed: ' + r.status);
        return r.json();
      })
      .then(data => { MODEL = data; return data; })
      .catch(err => {
        console.error('Could not load model_export.json.', err);
        console.error('If you opened this file directly (file://), most browsers block ' +
          'fetch() for local files. Run a local server instead, e.g.:\n' +
          '  python3 -m http.server 8000\nthen open http://localhost:8000/index.html');
        throw err;
      });
    return loadPromise;
  }

  const TYPE_NAME_RE = /\b(INFJ|ENTP|INTP|INTJ|ENTJ|ENFJ|INFP|ENFP|ISFP|ISTP|ISFJ|ISTJ|ESTP|ESFP|ESTJ|ESFJ)\b/gi;

  function cleanText(raw) {
    let t = raw.replace(/https?:\/\/\S+|www\.\S+/g, ' ');
    t = t.replace(TYPE_NAME_RE, ' '); // leakage fix: strip MBTI type-name mentions
    t = t.replace(/[^a-zA-Z' ]/g, ' ');
    return t.toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function tfidfVector(words) {
    const counts = {};
    for (const w of words) {
      if (Object.prototype.hasOwnProperty.call(MODEL.vocab, w)) {
        counts[w] = (counts[w] || 0) + 1;
      }
    }
    const dim = Object.keys(MODEL.vocab).length;
    const vec = new Float64Array(dim);
    let matches = 0;
    for (const w in counts) {
      const idx = MODEL.vocab[w];
      const tf = MODEL.sublinear_tf ? (1 + Math.log(counts[w])) : counts[w];
      vec[idx] = tf * MODEL.idf[idx];
      matches++;
    }
    let norm = 0;
    for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < vec.length; i++) vec[i] /= norm;
    return { vec, matches };
  }

  function lexiconVector(words) {
    const n = Math.max(words.length, 1);
    const cats = Object.keys(MODEL.lexicon_categories);
    return cats.map(cat => {
      const set = new Set(MODEL.lexicon_categories[cat]);
      let c = 0;
      for (const w of words) if (set.has(w)) c++;
      return c / n;
    });
  }

  function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }

  function predict(rawText) {
    if (!MODEL) throw new Error('Model not loaded yet — call InsightModel.load() first.');
    const clean = cleanText(rawText);
    const words = clean.split(' ').filter(Boolean);
    const { vec: tfidf, matches } = tfidfVector(words);
    const lex = lexiconVector(words);

    const results = {};
    for (const trait in MODEL.traits) {
      const T = MODEL.traits[trait];
      let dot = T.intercept;
      for (let i = 0; i < tfidf.length; i++) dot += tfidf[i] * T.coef[i];
      for (let i = 0; i < lex.length; i++) dot += lex[i] * T.coef[tfidf.length + i];
      results[trait] = { p: sigmoid(dot), ...T };
    }
    return { results, wordCount: words.length, matches };
  }

  function isLoaded() { return !!MODEL; }

  return { load, predict, isLoaded };
})();
