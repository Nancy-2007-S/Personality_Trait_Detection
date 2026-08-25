/* ============================================================
   InsightEngine — store.js
   Simple localStorage-backed history of past analyses.
   Note: if this site is viewed inside an embedded/sandboxed preview
   (rather than run via a local server or real hosting), localStorage
   may be blocked by the browser — history will just be empty each
   load in that case. Everything else still works.
   ============================================================ */

const InsightStore = (() => {
  const KEY = 'insightengine_history_v1';

  function safeGet() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('InsightStore: localStorage unavailable, history will not persist.', e);
      return [];
    }
  }

  function safeSet(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      console.warn('InsightStore: could not save history.', e);
      return false;
    }
  }

  function all() {
    return safeGet().sort((a, b) => b.ts - a.ts);
  }

  function add(entry) {
    const list = safeGet();
    list.push({ id: 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7), ts: Date.now(), ...entry });
    safeSet(list);
  }

  function remove(id) {
    const list = safeGet().filter(e => e.id !== id);
    safeSet(list);
  }

  function clear() {
    safeSet([]);
  }

  return { all, add, remove, clear };
})();
