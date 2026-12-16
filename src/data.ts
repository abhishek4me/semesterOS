import { createContext, useContext, useState, useEffect } from 'react';
import catalog from './generated/catalog.json';
import { day, percent, type Semester, type Topic, type Module } from './model';
export const terms = catalog.semesters as unknown as Semester[];
export const subjects = terms.flatMap(t => t.subjects);
export const modules = subjects.flatMap(s => s.modules);
export const topics = modules.flatMap(m => m.topics);
export const base = import.meta.env.BASE_URL;
export const searchURL = base + catalog.searchFile;
export const owner = (url: string) => subjects.find(s => url === s.url || url.startsWith(s.url + '/'))!;
export const parentOf = (t: Topic) => owner(t.url).modules.find(m => m.number === t.module)!;
export const latest = (list: Topic[]) => list.map(t => t.updated).sort().at(-1);
export const minutes = (list: Topic[]) => list.reduce((a, t) => a + t.minutes, 0);
export const dateText = (s?: string) => s ? new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export type RecordData = {
  slide?: number;
  opened?: number;
  done?: boolean;
  mastered?: boolean;
  marked?: boolean;
  hard?: boolean;
  revise?: boolean;
  note?: string;
  history?: number[];
  scores?: Record<string, boolean>;
};

export type Progress = {
  version: 1;
  records: Record<string, RecordData>;
  activity: Record<string, number>;
  name: string;
  heatmap: boolean;
  lastPath?: string;
};
export const empty: Progress = { version: 1, records: {}, activity: {}, name: 'Abhishek', heatmap: true };
export const key = 'semester-os-v1';

export function restore(raw: string): Progress {
  const p = JSON.parse(raw);
  const dict = (o: unknown) => !!o && typeof o === 'object' && !Array.isArray(o);
  if (p?.version !== 1 || typeof p.name !== 'string' || !dict(p.activity) || !dict(p.records) || !Object.values(p.activity).every(Number.isFinite))
    throw Error('Invalid SemesterOS backup.');
  for (const [id, r] of Object.entries(p.records) as [
    string,
    RecordData
  ][]) {
    if (!dict(r) || id in Object.prototype || !/^[-a-z0-9]+$/.test(id) ||
      (r.history !== undefined && (!Array.isArray(r.history) || !r.history.every(Number.isFinite))) ||
      (r.note !== undefined && typeof r.note !== 'string') || (r.slide !== undefined && (!Number.isInteger(r.slide) || r.slide < 1)) ||
      (r.opened !== undefined && !Number.isFinite(r.opened)) || (r.scores !== undefined && (!dict(r.scores) || !Object.values(r.scores).every(x => typeof x === 'boolean'))) ||
      [r.done, r.mastered, r.marked, r.hard, r.revise].some(x => x !== undefined && typeof x !== 'boolean'))
      throw Error('Invalid topic record.');
  }
  return p;
}

export function useStore() {
  const [p, set] = useState<Progress>(() => {
    try {
      return restore(localStorage.getItem(key) || '');
    }
    catch {
      return empty;
    }
  });
  const [warning, warn] = useState('');
  function update(fn: (p: Progress) => Progress) {
    set(prev => {
      const value = fn(prev);
      try {
        localStorage.setItem(key, JSON.stringify(value));
      }
      catch {
        queueMicrotask(() => warn('Storage full or disabled. Export progress before leaving.'));
      }
      return value;
    });
  }
  function patch(t: Topic, delta: RecordData, visit = false) {
    update(old => {
      const d = day();
      return {
        ...old, records: { ...old.records, [t.id]: { ...old.records[t.id], ...delta } },
        ...(visit ? { lastPath: t.url, activity: { ...old.activity, [d]: (old.activity[d] || 0) + 1 } } : {})
      };
    });
  }
  const get = (t: Topic) => p.records[t.id] || {};
  const count = (list: Topic[]) => list.filter(t => get(t).done).length;
  const last = (list: Topic[]) => list.filter(t => get(t).opened).sort((a, b) => get(b).opened! - get(a).opened!)[0];
  const resume = (t: Topic) => t.url + '?slide=' + Math.min(t.slides, get(t).slide || 1);
  return { p, get, count, last, patch, update, resume, warning };
}
export const Store = createContext<ReturnType<typeof useStore>>(null!);
export const useProgress = () => useContext(Store);
export const Current = createContext(terms[0]);
export const useTerm = () => useContext(Current);

export function status(r: RecordData) {
  return r.revise ? 'Needs revision' : r.mastered ? 'Mastered' : r.done ? 'Completed' : r.opened ? 'Currently studying' : 'Available to study';
}

export function coverage(list: Module[], records: Progress['records']) {
  const all = list.flatMap(m => m.syllabus);
  if (!all.length || list.some(m => !m.syllabus.length))
    return '';
  const uploaded = list.flatMap(m => m.topics);
  return 'Syllabus coverage ' + percent(uploaded.length, all.length) + '% · Overall completion ' + percent(uploaded.filter(t => records[t.id]?.done).length, all.length) + '%';
}

export function download(name: string, data: BlobPart, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

export type Deck = {
  slides: string[];
  images: Record<string, string>;
  trusted: boolean;
};
export async function loadTopic(t: Topic): Promise<Deck> {
  const res = await fetch(base + t.file);
  if (!res.ok)
    throw Error('Notes unavailable. Reconnect to download this subject.');
  return res.json();
}

export function useDecks(list: Topic[]) {
  const [result, set] = useState<{
    id: string;
    decks?: Deck[];
    error?: string;
  }>({ id: '' });
  const id = list.map(t => t.file).join(',');
  useEffect(() => {
    let active = true;
    Promise.all(list.map(loadTopic)).then(decks => {
      if (active)
        set({ id, decks });
    }, () => {
      if (active)
        set({ id, error: 'Notes unavailable. Reconnect and retry.' });
    });
    return () => { active = false; };
  }, [id]);
  return result.id === id ? result : { id };
}
