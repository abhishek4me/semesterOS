import { useEffect, useMemo, useState } from 'react';
import Fuse, { type FuseResultMatch } from 'fuse.js';
import { Link, useNavigate } from 'react-router-dom';
import type { Entry } from './model';
import { searchURL } from './data';
import { Modal } from './ui';
let cached: Entry[] | undefined;

function hit(value: string, match?: FuseResultMatch) {
  const ranges = match?.indices || [];
  let offset = Math.max(0, (ranges[0]?.[0] || 0) - 38);
  const end = offset + 135, parts: React.ReactNode[] = [offset ? '…' : ''];
  for (const [a, b] of ranges) {
    if (a > end)
      break;
    parts.push(value.slice(offset, a), <mark key={a}>{value.slice(a, b + 1)}</mark>);
    offset = b + 1;
  }
  parts.push(value.slice(offset, end), end < value.length ? '…' : '');
  return parts;
}

export default function Find({ close }: {
  close: () => void;
}) {
  const [items, set] = useState(cached), [q, query] = useState(''), [idx, pick] = useState(0), [error, fail] = useState(false);
  const go = useNavigate();
  useEffect(() => {
    if (!items)
      fetch(searchURL).then(r => r.json()).then(data => set(cached = data)).catch(() => fail(true));
  }, []);
  const engine = useMemo(() => new Fuse(items || [], { keys: [{ name: 'title', weight: 3 }, 'text'], includeMatches: true, threshold: .32, ignoreLocation: true, minMatchCharLength: 1 }), [items]);
  const rows = useMemo(() => q.trim() ? engine.search(q.trim(), { limit: 60 }).sort((a, b) => ['Subjects', 'Modules', 'Topics', 'Slides'].indexOf(a.item.group) - ['Subjects', 'Modules', 'Topics', 'Slides'].indexOf(b.item.group)) : (items || []).filter(x => x.group === 'Subjects').map(item => ({ item, matches: [] as FuseResultMatch[] })), [q, engine]);
  useEffect(() => document.getElementById('choice' + idx)?.scrollIntoView({ block: 'nearest' }), [idx]);
  return <Modal title="Search SemesterOS" close={close}>
    <input autoFocus className="full" placeholder="Topics, course codes, definitions…" aria-label="Search notes" value={q} onChange={e => { query(e.target.value); pick(0); }} onKeyDown={e => {
      if (e.key === 'Enter' && rows[idx]) {
        e.preventDefault();
        go(rows[idx].item.url);
        close();
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        pick((idx + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % (rows.length || 1));
      }
    }} />
    <div className="results">{rows.map(({ item, matches }, i) => <div key={item.url + i}>{item.group !== rows[i - 1]?.item.group && <h4>{item.group}</h4>}
      <Link id={'choice' + i} to={item.url} onClick={close} className={idx === i ? 'selected' : ''}>
        <strong>{hit(item.title, matches?.find(m => m.key === 'title'))}</strong>
        <small>{item.context}</small>
        {matches?.some(m => m.key === 'text') && <small>{hit(item.text, matches.find(m => m.key === 'text'))}</small>}</Link>
    </div>)}
      {!rows.length && <p>{error ? 'Search index unavailable offline.' : items ? 'No matches. Try a different term.' : 'Loading index…'}</p>}</div>
  </Modal>;
}
