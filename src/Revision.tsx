import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Printer, ArrowRight, ArrowLeft } from 'lucide-react';
import { useProgress, useTerm, useDecks, owner } from './data';
import { TopicLink, Loading, Mark } from './ui';
import { filters, useFilter } from './Course';
import { formats, type Topic } from './model';
import { Slide } from './Slide';

export default function Revision() {
  const { subjects, number } = useTerm(), [params, set] = useSearchParams(), include = useFilter();
  const [selected, select] = useState<string[]>([]);
  const s = subjects.find(s => s.slug === params.get('subject')), m = s?.modules.find(m => m.number === Number(params.get('module')));
  const filter = params.get('filter') || 'all', format = params.get('format') || 'quick';
  const pool = (m ? [m] : s ? s.modules : subjects.flatMap(a => a.modules)).flatMap(a => a.topics).filter(t => include(t, filter));
  const list = pool.filter(t => !selected.length || selected.includes(t.id));
  const available = list.filter(t => t.kinds.some(k => k.split(' ').includes(format)));
  const run = ['read', 'print', 'study'].some(k => params.has(k));
  function change(k: string, v: string) {
    const p = new URLSearchParams(params);
    if (k === 'subject')
      p.delete('module');
    if (k !== 'format')
      select([]);
    p.set(k, v);
    set(p, { replace: true });
  }
  const [session, start] = useState<Topic[]>([]);
  const [fixed, freeze] = useState<Topic[] | null>(null);
  useEffect(() => {
    if (run) {
      freeze(session.length ? session : available);
      window.scrollTo(0, 0);
    }
    else {
      freeze(null);
      start([]);
    }
  }, [run]);
  if (run)
    return <Session list={fixed || available} format={format} continuous={!params.has('study')} printing={params.has('print')} exit={() => {
      const p = new URLSearchParams(params);
      for (const key of ['read', 'study', 'print'])
        p.delete(key);
      set(p, { replace: true });
    }} />;
  return <div className="stack">
    <h1>Revision</h1>
    <p>Semester {number} · Choose material and study at your own pace.</p>
    <section className="panel pad stack">
      <div className="fields">
        <label>Subject<select value={s?.slug || ''} onChange={e => change('subject', e.target.value)}>
          <option value="">Entire semester</option>{subjects.map(a => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select>
        </label>
        <label>Module<select disabled={!s} value={m?.number || ''} onChange={e => change('module', e.target.value)}>
          <option value="">All modules</option>{s?.modules.map(a => <option key={a.number} value={a.number}>{a.number}. {a.name}</option>)}</select>
        </label>
        <label>Include<select value={filter} onChange={e => change('filter', e.target.value)}>{Object.entries(filters).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label>Format<select value={format} onChange={e => change('format', e.target.value)}>{Object.entries(formats).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
      </div>
      <div className="row wrap">{['study', 'read', 'print'].map((k, i) => <button key={k} disabled={!available.length} className={i === 0 ? 'primary' : 'outline'} onClick={() => {
        start(available);
        const p = new URLSearchParams(params); p.set(k, '1'); set(p);
      }}>{['Start revision', 'Read continuously', 'Print / PDF'][i]}</button>)}</div>
      <p>{available.length ? available.length + ' of ' + list.length + ' topics have this material.' : 'No matching material yet. Try another format or selection.'}</p>
    </section>
    <section className="panel pad">
      <div className="between">
        <h2>Select topics</h2>{!!selected.length && <button onClick={() => select([])}>Clear selection</button>}</div>
      <small>Leave unchecked to include every matching topic.</small>
      {pool.map(t => <div key={t.id} className="row item">
        <input type="checkbox" aria-label={'Include ' + t.title} checked={selected.includes(t.id)} onChange={e => select(e.target.checked ? [...selected, t.id] : selected.filter(v => v !== t.id))} />
        <TopicLink t={t} />
        <Mark t={t} />
      </div>)}</section>
  </div>;
}

function Session({ list, format, continuous, printing, exit }: {
  list: Topic[];
  format: string;
  continuous: boolean;
  printing: boolean;
  exit: () => void;
}) {
  const { get, patch } = useProgress(), [index, jump] = useState(0);
  const slides = list.flatMap(t => t.kinds.flatMap((k, i) => k.split(' ').includes(format) ? [{ t, i }] : []));
  const selection = continuous ? slides : slides.slice(index, index + 1);
  const needed = continuous ? list : selection.map(x => x.t);
  const { decks, error } = useDecks(needed);
  useEffect(() => window.scrollTo(0, 0), [index]);
  const [done, save] = useState<string[]>([]);
  useEffect(() => {
    if (continuous)
      return;
    function navigate(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || document.querySelector('dialog[open]') || (e.target as HTMLElement)?.closest?.('button,input,textarea,a,summary,select,[contenteditable]'))
        return;
      const next = e.key === 'ArrowRight' || e.key === ' ' ? index + 1 : e.key === 'ArrowLeft' ? index - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? slides.length - 1 : null;
      if (next !== null && next >= 0 && next < slides.length) {
        e.preventDefault();
        jump(next);
      }
    }
    window.addEventListener('keydown', navigate);
    return () => window.removeEventListener('keydown', navigate);
  }, [index, slides.length, continuous]);
  return <div className="stack">
    <div className="between no-print wrap">
      <button className="outline" onClick={exit}>
        <ArrowLeft size={18} />Revision settings</button>
      <h2>{formats[format as keyof typeof formats]}</h2>
      <button disabled={!decks || !slides.length} className={printing ? 'primary' : 'outline'} onClick={() => window.print()}>
        <Printer size={18} />Print / PDF</button>
    </div>
    {error ? <div role="alert">{error}</div> : !decks ? <Loading /> : !slides.length ? <p>No matching material available.</p> : selection.map(({ t, i }) => {
      const d = decks[needed.indexOf(t)], r = get(t);
      return <section key={t.id + i} className={'panel slide ' + (format === 'summary' ? 'summary' : '')}>
        <div className="between kicker">
          <Link to={t.url + '?slide=' + (i + 1)}>{owner(t.url).abbr} · {t.title} {t.demo && ' · Demo'}</Link>
          <span className="no-print">
            <Mark t={t} />
          </span>
        </div>
        <Slide value={d.slides[i]} images={d.images} trusted={d.trusted} exam={t.exams?.[i + 1]} score={(q, ok) => patch(t, { scores: { ...r.scores, [i + 1 + '-' + q]: ok } })} />
        {slides.filter(a => a.t === t).at(-1)?.i === i && <button className="outline no-print" disabled={done.includes(t.id)} onClick={() => {
          patch(t, { revise: false, history: [...r.history || [], Date.now()] }, true);
          save([...done, t.id]);
        }}>{done.includes(t.id) ? 'Revision recorded' : 'Mark topic revised'}</button>}
      </section>;
    })}
    {!continuous && !!slides.length && <div className="between controls panel no-print">
      <button disabled={!index} onClick={() => jump(index - 1)}>Previous</button>{index + 1} / {slides.length}<button className="primary" onClick={() => index === slides.length - 1 ? exit() : jump(index + 1)}>{index === slides.length - 1 ? 'Finish' : 'Next'}<ArrowRight size={17} />
      </button>
    </div>}
  </div>;
}
