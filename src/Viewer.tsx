import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PanelLeft, NotebookPen, Check, ArrowRight, ArrowLeft, Maximize2, Minimize2, Copy, Flag, Printer } from 'lucide-react';
import { useDecks, useProgress, owner, parentOf, status, useTerm } from './data';
import { type Topic, percent } from './model';
import { Bar, Crumbs, Loading, Mark } from './ui';
import { Slide } from './Slide';

export default function Viewer({ t }: {
  t: Topic;
}) {
  const { decks, error } = useDecks([t]), deck = decks?.[0];
  const { patch, get, resume } = useProgress(), r = get(t), sem = useTerm();
  const s = owner(t.url), m = parentOf(t);
  const [params, set] = useSearchParams();
  const mode = params.get('mode') || 'slide', read = mode === 'read';
  const all = t.headings.map((_, i) => i + 1);
  const quick = all.filter(n => t.kinds[n - 1].split(' ').includes('quick'));
  const pages = mode === 'quick' && quick.length ? quick : all;
  const requested = Number(params.get('slide') || r.slide || 1);
  const current = pages.includes(requested) ? requested : pages[0], idx = pages.indexOf(current);
  const reading = read ? Math.min(t.slides, r.slide || current) : current;
  const position = read ? reading - 1 : idx;
  const [side, toggle] = useState(innerWidth > 980), [notes, annotate] = useState(false), [full, present] = useState(false), [copied, setCopy] = useState(false);
  const root = useRef<HTMLDivElement>(null), start = useRef<[
    number,
    number
  ] | null>(null);
  const related = s.modules.flatMap(a => a.topics).filter(a => a !== t && (a.module === m.number || a.tags.some(tag => t.tags.includes(tag)))).sort((a, b) => Number(b.tags.some(tag => t.tags.includes(tag))) - Number(a.tags.some(tag => t.tags.includes(tag)))).slice(0, 5);
  const move = (to: number, nextMode = mode, replace = false) => {
    if (to)
      set({ slide: String(to), mode: nextMode }, { replace });
  };
  function fullscreen() {
    if (full) {
      present(false);
      if (document.fullscreenElement)
        document.exitFullscreen().catch(() => { });
      return;
    }
    present(true);
    root.current?.requestFullscreen?.().catch(() => { });
  }
  useEffect(() => {
    const sync = () => present(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  useEffect(() => {
    if (!deck)
      return;
    if (!params.has('slide'))
      move(current, mode, true);
    patch(t, { slide: current, opened: Date.now() }, true);
    if (read)
      document.getElementById('slide-' + current)?.scrollIntoView({ block: 'start' });
    else if (full)
      root.current?.scrollTo(0, 0);
    else
      window.scrollTo(0, 0);
    setCopy(false);
  }, [current, deck, mode]);
  useEffect(() => {
    if (!deck || !read)
      return;
    let timer: number;
    const track = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const visible = all.filter(n => (document.getElementById('slide-' + n)?.getBoundingClientRect().top ?? Infinity) < innerHeight * .45).at(-1);
        if (visible && visible !== get(t).slide)
          patch(t, { slide: visible, opened: Date.now() }, true);
      }, 200);
    };
    window.addEventListener('scroll', track);
    return () => { window.removeEventListener('scroll', track); clearTimeout(timer); };
  }, [read, deck, r.slide]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || document.querySelector('dialog[open]') || (e.target as HTMLElement)?.closest?.('textarea,input,select,[contenteditable],button,a,summary'))
        return;
      switch (e.key.toLowerCase()) {
        case 'arrowright':
        case ' ':
          move(pages[position + 1]);
          break;
        case 'arrowleft':
          move(pages[position - 1]);
          break;
        case 'home':
          move(pages[0]);
          break;
        case 'end':
          move(pages.at(-1)!);
          break;
        case 'f':
          fullscreen();
          break;
        case 'escape':
          if (full)
            fullscreen();
          break;
        case 'b':
          patch(t, { marked: !r.marked });
          break;
        default: return;
      }
      e.preventDefault();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  if (error)
    return <p role="alert">{error}</p>;
  if (!deck)
    return <Loading />;
  const scores = Object.values(r.scores || {});
  return <div className={'viewer ' + (full ? 'present' : '')} ref={root}>
    <div className="no-print viewer-head">
      <Crumbs urls={[[s.url, s.name], [m.url, 'Module ' + m.number]]} />
      <div className="between wrap">
        <div className="row grow">
          <button className="icon" aria-pressed={side} aria-label="Toggle sidebar" onClick={() => toggle(!side)}>
            <PanelLeft />
          </button>
          <h3>{t.title} {t.demo && <span className="tag">Demo</span>}</h3>
        </div>
        <div className="row wrap">
          <select value={mode} aria-label="Study mode" onChange={e => move(e.target.value === 'quick' ? quick[0] : r.slide || current, e.target.value)}>
            <option value="slide">Slide mode</option>
            <option value="read">Continuous reading</option>
            <option value="quick" disabled={!quick.length}>Quick revision</option>
          </select>
          <button className="icon" aria-label="Personal notes" title="Personal notes" aria-pressed={notes} onClick={() => annotate(!notes)}>
            <NotebookPen />
          </button>
          <button className="icon" aria-label="Copy slide link" title="Copy slide link" onClick={async () => {
            const url = new URL(location.href); url.search = '?slide=' + (read ? r.slide || current : current);
            try {
              await navigator.clipboard.writeText(url.href);
              setCopy(true);
            }
            catch {
              prompt('Copy slide link', url.href);
            }
          }}>{copied ? <Check /> : <Copy />}</button>
          <button className="icon" aria-label="Print current view" onClick={() => window.print()}>
            <Printer />
          </button>
        </div>
      </div>
    </div>
    <div className="study-layout">
      {side && !full && <aside className="panel pad stack expand no-print">
        <h3>Subjects</h3>{sem.subjects.map(a => <Link key={a.url} className={a === s ? 'active' : ''} to={a.url}>{a.name}</Link>)}
        <h3>{s.abbr} modules</h3>{s.modules.map(a => <div key={a.url}>
          <Link className={a === m ? 'active' : ''} to={a.url}>{a.number}. {a.name}</Link>
          {a === m && a.topics.map(b => <Link className={'sub ' + (t === b ? 'active' : '')} key={b.id} to={resume(b)}>{b.title}</Link>)}</div>)}
        <h3>On this topic</h3>{t.headings.map((h, i) => <button key={i} aria-current={i + 1 === current ? 'step' : undefined} onClick={() => {
          move(i + 1, read ? 'read' : 'slide');
          if (innerWidth < 981)
            toggle(false);
        }}>{i + 1}. {h}</button>)}
      </aside>}
      <div className="grow stage" onTouchStart={e => { const point = e.touches[0]; start.current = (e.target as HTMLElement).closest('.tablebox,pre,button,.math,.drawing') ? null : [point.clientX, point.clientY]; }} onTouchEnd={e => {
        if (read || !start.current)
          return;
        const dx = e.changedTouches[0].clientX - start.current[0], dy = e.changedTouches[0].clientY - start.current[1];
        if (Math.abs(dx) > 65 && Math.abs(dy) < 45)
          move(pages[idx + (dx < 0 ? 1 : -1)]);
      }}>
        {(read ? all : [current]).map(n => <section key={n} id={'slide-' + n} className="panel slide expand">
          <div className="between kicker">
            <span>{s.abbr} · Module {m.number} {t.demo && ' · Demo'}</span>
            <span>Slide {n} / {t.slides}</span>
          </div>
          <Slide value={deck.slides[n - 1]} images={deck.images} trusted={deck.trusted} exam={t.exams?.[n]} score={(i, ok) => patch(t, { scores: { ...r.scores, [n + '-' + i]: ok } })} />
        </section>)}
        <div className="controls panel no-print">
          <Bar value={percent(position + 1, pages.length)} />
          <div className="between wrap">
            <div className="row">
              <button className="icon" aria-label="Previous slide" disabled={!position} onClick={() => move(pages[position - 1])}>
                <ArrowLeft />
              </button>
              <span aria-live="polite">{position + 1} / {pages.length}</span>
              <button className="icon" aria-label="Next slide" disabled={position === pages.length - 1} onClick={() => move(pages[position + 1])}>
                <ArrowRight />
              </button>
            </div>
            <div className="row">
              <Mark t={t} />
              <button className="icon" aria-label="Fullscreen" title="Fullscreen (F)" onClick={fullscreen}>{full ? <Minimize2 /> : <Maximize2 />}</button>
              <button className={r.done ? 'outline' : 'primary'} aria-label="Mark as completed" aria-pressed={!!r.done} onClick={() => patch(t, { done: !r.done, mastered: false, revise: !r.done })}>
                <Check size={18} />
                <span>{r.done ? 'Completed' : 'Mark complete'}</span>
              </button>
            </div>
          </div>
        </div>
        {!full && <div className="panel pad stack no-print">
          <div className="between wrap">
            <strong>{status(r)}</strong>
            <button className="outline" aria-pressed={!!r.hard} onClick={() => patch(t, { hard: !r.hard })}>
              <Flag size={17} />{r.hard ? 'Marked difficult' : 'Mark difficult'}</button>
          </div>
          <div className="row wrap">
            <button onClick={() => patch(t, { revise: !r.revise, mastered: false })}>{r.revise ? 'Clear revision flag' : 'Needs revision'}</button>
            <button onClick={() => patch(t, { mastered: !r.mastered, done: true, revise: false })}>{r.mastered ? 'Undo mastery' : 'Mark mastered'}</button>
          </div>
          {!!r.history?.length && <small>Revised {r.history.length} times · Last revision {new Date(r.history.at(-1)!).toLocaleString()}</small>}
          {!!scores.length && <small>Quiz results · {scores.filter(Boolean).length} of {scores.length} correct</small>}
          {!!related.length && <>
            <h3>Related topics</h3>{related.map(a => <Link key={a.id} to={resume(a)} className="text-link">{a.title}</Link>)}</>}
        </div>}
      </div>
      {notes && !full && <aside className="panel pad expand no-print notes">
        <label>Personal notes<textarea rows={14} placeholder="Saved on this device" value={r.note || ''} onChange={e => patch(t, { note: e.target.value })} />
        </label>
      </aside>}
    </div>
  </div>;
}
