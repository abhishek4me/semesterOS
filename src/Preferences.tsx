import { useState, useRef, useEffect } from 'react';
import { download, empty, useProgress, useTerm, restore, base, searchURL } from './data';
import { day, type Subject } from './model';
import { Modal } from './ui';

function files(s: Subject) { return s.modules.flatMap(m => m.topics.flatMap(t => [base + t.file, ...t.assets.map(a => base + a)])); }

export default function Preferences({ close }: {
  close: () => void;
}) {
  const { p, update } = useProgress(), term = useTerm(), input = useRef<HTMLInputElement>(null);
  const [info, tell] = useState(''), [pending, busy] = useState(''), [offline, set] = useState<string[]>([]);
  const supported = import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window;
  async function check() {
    if (!supported)
      return;
    const result: string[] = [];
    for (const s of term.subjects) {
      const urls = files(s);
      if (urls.length && (await Promise.all(urls.map(url => caches.match(url)))).every(Boolean))
        result.push(s.code);
    }
    set(result);
  }
  useEffect(() => { check().catch(() => tell('Cannot access the offline cache.')); }, []);
  async function store(s: Subject) {
    busy(s.code);
    try {
      await navigator.serviceWorker.ready;
      const cache = await caches.open('semester-downloads-' + base);
      await cache.addAll([...new Set([...files(s), searchURL])]);
      await check();
      tell(s.name + ' downloaded. Reload online once if this is your first installation.');
    }
    catch {
      tell('Download failed. Check the connection and available storage.');
    }
    finally {
      busy('');
    }
  }
  return <Modal title="Settings" close={close}>
    <div className="stack">
      <p>{term.programme} · {term.university} · {term.scheme} Scheme · Class of {term.graduation}</p>
      <label>First name<input maxLength={40} value={p.name} onChange={e => { const name = e.target.value; update(old => ({ ...old, name })); }} />
      </label>
      <label className="row">
        <input type="checkbox" checked={p.heatmap} onChange={() => update(old => ({ ...old, heatmap: !old.heatmap }))} />Show study activity</label>
      <h3>Progress and notes</h3>
      <p>Stored in this browser on this device. Clearing site data can erase progress, annotations, downloads and local drafts. Export editor drafts separately.</p>
      <div className="row wrap">
        <button className="primary" onClick={() => download('semester-progress-' + day() + '.json', JSON.stringify(p, null, 2))}>Export progress</button>
        <button className="outline" onClick={() => input.current?.click()}>Import progress</button>
        <input type="file" hidden accept=".json" ref={input} onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file)
            return;
          try {
            const backup = restore(await file.text());
            if (confirm('Replace this device’s learning progress and personal notes with the backup?')) {
              update(() => backup);
              tell('Progress restored.');
            }
          }
          catch {
            tell('Invalid backup. Use a SemesterOS progress JSON file.');
          }
        }} />
        <button className="outline" onClick={() => download('personal-notes.json', JSON.stringify(Object.fromEntries(Object.entries(p.records).filter(([, r]) => r.note).map(([k, r]) => [k, r.note])), null, 2))}>Back up notes</button>
        <button onClick={() => {
          if (confirm('Reset all progress, bookmarks and personal annotations? This cannot be undone.')) {
            update(() => ({ ...empty, name: p.name, heatmap: p.heatmap }));
            tell('Progress reset.');
          }
        }}>Reset progress</button>
      </div>
      {info && <p role="status" className="notice">{info}</p>}
      <h3>Offline library</h3>
      <p>{supported ? 'Use Install app or Add to Home Screen in your browser. Open once online after each update.' : 'Offline downloads require a production build, HTTPS or localhost and a compatible browser.'}</p>
      {term.subjects.map(s => <div key={s.code} className="between">
        <span>{s.name}</span>{!files(s).length ? <small>No notes</small> : <button className="outline" disabled={!!pending || !supported} onClick={() => store(s)}>{pending === s.code ? 'Saving…' : offline.includes(s.code) ? 'Downloaded · Refresh' : 'Download'}</button>}</div>)}
      <h3>Study shortcuts</h3>
      <small>← / → · Previous / Next slide<br />Space · Next slide<br />Home / End · First / Last<br />F · Fullscreen · Esc · Exit<br />B · Bookmark · ⌘ / Ctrl + K · Search</small>
    </div>
  </Modal>;
}
