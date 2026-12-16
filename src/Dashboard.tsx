import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Layers, CalendarDays, Plus, LayoutGrid, List, Files, Bookmark, Flag, CircleCheck, RotateCcw } from 'lucide-react';
import { Chip } from './Chip';
import { Bar, Icon, TopicLink, blank } from './ui';
import { useTerm, useProgress, latest, dateText, owner } from './data';
import { day, percent } from './model';

export function Directory({ home = false }: {
  home?: boolean;
}) {
  const { subjects } = useTerm(), { count } = useProgress();
  const [list, toggle] = useState(localStorage.getItem('directory') === 'list');
  return <section id="subjects">
    <div className="between sectionhead">
      <h2>{home ? 'My subjects' : 'Subjects'} <span className="count">{subjects.length}</span>
      </h2>
      <div className="switch">{[LayoutGrid, List].map((Glyph, i) => <button key={i} className="icon" aria-label={i ? 'List view' : 'Grid view'} aria-pressed={list === !!i} onClick={() => { toggle(!!i); localStorage.setItem('directory', i ? 'list' : 'grid'); }}>
        <Glyph size={17} />
      </button>)}</div>
    </div>
    <div className={list ? 'directory rows' : 'directory'}>{subjects.map(s => {
      const a = s.modules.flatMap(m => m.topics), n = count(a), v = percent(n, a.length);
      return <Link key={s.code} to={s.url} className="panel subject" style={{ '--accent': 'var(--' + s.accent + ')' } as React.CSSProperties}>
        <div className="row">
          <Icon s={s} />
          <div className="row micro">
            <code>{s.code}</code>
            <i /> {s.credits} credits</div>
          <ArrowUpRight className="jump" size={19} />
        </div>
        <h3>{s.name}</h3>
        <div className="row details">
          <Layers />{s.modules.length} modules <i />
          <Files />{a.length} topics</div>
        <div className="meter">
          <div className="between">
            <span>{n} of {a.length} completed</span>
            <b>{v}%</b>
          </div>
          <Bar value={v} />
        </div>
        <small className="updated">{a.length ? 'Updated ' + dateText(latest(a)) : 'No notes yet'}</small>
      </Link>;
    })}</div>
  </section>;
}

function Activity() {
  const { p } = useProgress();
  const days = Array.from({ length: 140 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i - 139);
    return day(d);
  });
  return <section className="panel pad">
    <h2>Study activity</h2>
    <p>{days.filter(d => p.activity[d]).length} active days in the last 20 weeks</p>
    <div className="heatmap">{days.map(d => <div key={d} title={d + ' · ' + (p.activity[d] || 0) + ' study actions'} style={p.activity[d] ? { background: 'var(--primary)', opacity: Math.min(.5 + p.activity[d] * .08, 1) } : {}} />)}</div>
  </section>;
}

export default function Dashboard() {
  const sem = useTerm(), { get, last, resume, p } = useProgress(), now = new Date(), hour = now.getHours();
  const all = sem.subjects.flatMap(s => s.modules.flatMap(m => m.topics)), recent = last(all), t = recent || all[0];
  const stats = [
    [CircleCheck, 'Topics learned', all.filter(t => get(t).done).length, 'learned'],
    [RotateCcw, 'Pending revision', all.filter(t => get(t).revise).length, 'pending'],
    [Bookmark, 'Bookmarked', all.filter(t => get(t).marked).length, 'marked'],
    [Flag, 'Difficult topics', all.filter(t => get(t).hard || t.difficulty === 'hard').length, 'hard']
  ] as const;
  return <>
    <div className="between welcome">
      <div>
        <h1>Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, {p.name}.</h1>
        <p className="row">
          <CalendarDays size={17} />{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} <i /> Semester {sem.number}</p>
      </div>
      <Link className="btn primary" to="/editor">
        <Plus size={19} />New note</Link>
    </div>
    {t ? <section className="hero">
      <Chip />
      <div className="hero-text">
        <div className="eyebrow row">
          <BookOpen size={18} />{recent ? 'Continue learning' : 'Start learning'}{t.demo && <span className="demo">Demo</span>}</div>
        <h2>{t.title}</h2>
        <div className="row hero-sub">{owner(t.url).name}<i />Module {t.module}<i />{recent ? 'Slide ' + Math.min(get(t).slide || 1, t.slides) + ' of ' : ''}{t.slides}{!recent && ' slides'}</div>
        <div className="row">
          <Link className="btn" to={resume(t)}>{recent ? 'Resume learning' : 'Start topic'}<ArrowRight size={18} />
          </Link>
          {recent && <div className="row readmeter">
            <Bar value={Math.min(100, percent(get(t).slide || 1, t.slides))} />{Math.min(100, percent(get(t).slide || 1, t.slides))}%</div>}</div>
      </div>
    </section> : <div className="panel pad">{blank}</div>}
    <Directory home />
    <div className="duo">
      <section className="panel pad">
        <h2>Recently updated</h2>
        {!all.length && <p>{blank}</p>}
        {[...all].sort((a, b) => b.updated.localeCompare(a.updated) || b.order - a.order).slice(0, 5).map(t => <div className="item between" key={t.id}>
          <TopicLink t={t} />
          <small>{dateText(t.updated)}</small>
        </div>)}</section>
      <section className="panel pad">
        <div className="between">
          <h2>Revision overview</h2>
          <Link className="text-link" to="/revision">Revise <ArrowRight size={16} />
          </Link>
        </div>
        {stats.map(([Glyph, label, n, f]) => <Link key={f} className="item row" to={'/revision?filter=' + f}>
          <Glyph size={18} />
          <span className="grow">{label}</span>
          <strong>{n}</strong>
        </Link>)}
        <small>{recent ? 'Last studied ' + new Date(get(recent).opened!).toLocaleString() : 'No study activity yet'}</small>
      </section>
    </div>
    {p.heatmap && <Activity />}
  </>;
}
