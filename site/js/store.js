// Visits are kept in this browser's localStorage. If storage is blocked, they last until the page closes.
const KEY = 'accessibility-analytics.visits';
const SESSION = 'accessibility-analytics.session';
const LIMIT = 50;
let memory = [];

export function loadVisits() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((v) => v && typeof v === 'object' && v.id) : [];
  } catch {
    return memory;
  }
}

export function saveVisit(visit) {
  const visits = [visit, ...loadVisits().filter((v) => v.id !== visit.id)].slice(0, LIMIT);
  memory = visits;
  try { localStorage.setItem(KEY, JSON.stringify(visits)); } catch { /* kept in memory */ }
}

export function clearVisits() {
  memory = [];
  try { localStorage.removeItem(KEY); } catch { /* nothing was saved */ }
}

// One id per browser tab, so moving between pages stays the same visit.
export function sessionId() {
  const fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
  try {
    const id = sessionStorage.getItem(SESSION) ?? fresh();
    sessionStorage.setItem(SESSION, id);
    return id;
  } catch {
    return fresh();
  }
}
