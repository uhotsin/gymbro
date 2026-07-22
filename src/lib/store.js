import { writable } from 'svelte/store';

const KEY = 'gymbro:data:v1';
const seed = { splits: [], sessions: [] };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    const p = JSON.parse(raw);
    return {
      splits: Array.isArray(p.splits) ? p.splits : [],
      sessions: Array.isArray(p.sessions) ? p.sessions : []
    };
  } catch {
    return seed;
  }
}

function createStore() {
  const { subscribe, update } = writable(load());
  subscribe((v) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(v));
    } catch {
      /* storage unavailable or full */
    }
  });
  return {
    subscribe,
    addSplit: (split) => update((d) => ({ ...d, splits: [...d.splits, split] })),
    updateSplit: (id, patch) =>
      update((d) => ({
        ...d,
        splits: d.splits.map((s) => (s.id === id ? { ...s, ...patch, id } : s))
      })),
    deleteSplit: (id) =>
      update((d) => ({ ...d, splits: d.splits.filter((s) => s.id !== id) })),
    addSession: (session) =>
      update((d) => ({ ...d, sessions: [...d.sessions, session] })),
    deleteSession: (id) =>
      update((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }))
  };
}

export const store = createStore();

export function uid() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

export function sessionVolume(session) {
  let v = 0;
  for (const ex of session.exercises ?? []) {
    for (const s of ex.sets ?? []) {
      v += (Number(s.reps) || 0) * (Number(s.kg) || 0);
    }
  }
  return Math.round(v);
}

export function lastSessionFor(sessions, splitId) {
  let best = null;
  for (const s of sessions) {
    if (s.splitId !== splitId) continue;
    if (!best || s.startedAt > best.startedAt) best = s;
  }
  return best;
}

export function dayKey(d) {
  const dt = d instanceof Date ? d : new Date(d);
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${m}-${day}`;
}

export function fmtDate(d) {
  return new Date(d).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function fmtKg(v) {
  return `${Math.round(v).toLocaleString()} kg`;
}

export function fmtDuration(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? h + ':' : ''}${mm}:${String(s).padStart(2, '0')}`;
}
