import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Printer, RotateCcw, BookOpen, Plus } from 'lucide-react';
import { percent, type Subject, type Module, type Topic } from './model';
import { useProgress, latest, dateText, minutes, status, coverage } from './data';
import { Bar, Icon, TopicLink, Mark, Crumbs, blank } from './ui';
export const filters = { all: 'All topics', unfinished: 'Incomplete', important: 'Important', marked: 'Bookmarked', hard: 'Difficult', learned: 'Learned', pending: 'Pending revision' };

export function useFilter() {
  const { get } = useProgress();
  return (t: Topic, key: string) => ({ all: true, unfinished: !get(t).done, important: t.importance === 'high', marked: get(t).marked, hard: get(t).hard || t.difficulty === 'hard', learned: get(t).done, pending: get(t).revise }[key] || false);
}

function Checklist({ m }: {
  m: Module;
}) {
  const { get, p } = useProgress();
  if (!m.syllabus.length)
    return <small>Official syllabus checklist pending</small>;
  return <div>
    <h3>Syllabus checklist</h3>
    <p>{coverage([m], p.records)}</p>{m.syllabus.map(item => {
      const t = m.topics.find(t => t.id === item.id);
      return <div className="item between" key={item.id}>{item.title}<span>{t ? status(get(t)) : 'Content not added'}</span>
      </div>;
    })}</div>;
}

function Overview({ m }: {
  m: Module;
}) {
  const [open, toggle] = useState(false);
  const { count, get } = useProgress(), list = m.topics, n = count(list), v = percent(n, list.length);
  return <section className="panel pad module">
    <div className="between">
      <Link className="grow" to={m.url}>
        <small>Module {m.number}</small>
        <h3>{m.name}</h3>
      </Link>
      <button className="icon" aria-label={'Toggle module ' + m.number} aria-expanded={open} onClick={() => toggle(!open)}>
        <ChevronDown />
      </button>
    </div>
    <p>{list.length ? list.length + ' topics · ' + minutes(list) + ' min · Updated ' + dateText(latest(list)) : 'Content not added · 0 topics'}</p>
    <div className="meter">
      <div className="between">{n} of {list.length} completed <b>{v}%</b>
      </div>
      <Bar value={v} />
    </div>
    {open && <div className="expand">{!list.length && <p>{blank}</p>}{list.map(t => <div className="item between" key={t.id}>
      <TopicLink t={t} />
      <small>{status(get(t))}</small>
    </div>)}<Checklist m={m} />
      <Link className="text-link" to={m.url}>Open module <ArrowRight size={17} />
      </Link>
    </div>}
  </section>;
}

function TopicList({ m }: {
  m: Module;
}) {
  const [filter, set] = useState('all'), [sort, sortBy] = useState('Syllabus order'), include = useFilter();
  const { get } = useProgress();
  const values = (t: Topic) => ({ 'Date added': -Date.parse(t.added), 'Recently updated': -Date.parse(t.updated), 'Difficulty': ['easy', 'medium', 'hard'].indexOf(t.difficulty), 'Completion': Number(!!get(t).done), 'Exam importance': ['high', 'medium', 'low'].indexOf(t.importance) }[sort] || 0);
  const list = m.topics.filter(t => include(t, filter)).sort((a, b) => values(a) - values(b));
  return <section className="panel pad stack">
    <div className="between wrap">
      <h2>Topics</h2>
      <div className="row wrap">
        <select aria-label="Filter topics" value={filter} onChange={e => set(e.target.value)}>{Object.entries(filters).map(([v, k]) => <option key={v} value={v}>{k}</option>)}</select>
        <select aria-label="Sort topics" value={sort} onChange={e => sortBy(e.target.value)}>{['Syllabus order', 'Date added', 'Recently updated', 'Difficulty', 'Completion', 'Exam importance'].map(x => <option key={x}>{x}</option>)}</select>
      </div>
    </div>
    {list.map(t => <article key={t.id} className="item">
      <div className="between">
        <TopicLink t={t} />
        <Mark t={t} />
      </div>
      <div className="row wrap">
        <span className="tag">{status(get(t))}</span>
        <small>{t.minutes} min · {t.difficulty} · {t.importance} importance</small>
      </div>
      <small>{t.demo ? 'Demonstration dates' : 'Taught'} {dateText(t.date)} · Added {dateText(t.added)} · Updated {dateText(t.updated)}</small>
    </article>)}
    {!list.length && <p>{m.topics.length ? 'No topics match these filters.' : blank}</p>}
    <Checklist m={m} />
  </section>;
}

export default function Course({ s, m }: {
  s: Subject;
  m?: Module;
}) {
  const list = m ? m.topics : s.modules.flatMap(a => a.topics);
  const { count, last, resume, p } = useProgress(), n = count(list), v = percent(n, list.length), recent = last(list);
  const rev = '/revision?subject=' + s.slug + (m ? '&module=' + m.number : '');
  return <div className="stack">
    <Crumbs urls={m ? [[s.url, s.name], [m.url, 'Module ' + m.number]] : [[s.url, s.name]]} />
    <section className="panel pad stack">
      <div className="row">
        <Icon s={s} />
        <code>{s.code}</code>
        <span>{s.credits} credits {s.syllabusCredits && ' · Syllabus ' + s.syllabusCredits}</span>
      </div>
      <h1>{m ? m.name : s.name}</h1>
      <p>{m ? 'Module ' + m.number : s.modules.length + ' modules'} · {list.length} topics · {minutes(list)} min · Last updated {dateText(latest(list))}</p>
      <div className="meter">
        <div className="between">{n} of {list.length} uploaded topics completed <b>{v}%</b>
        </div>
        <Bar value={v} />
      </div>
      {coverage(m ? [m] : s.modules, p.records) && <p>{coverage(m ? [m] : s.modules, p.records)}</p>}
      <div className="row wrap">{!!list.length && <>
        <Link className="btn primary" to={resume(recent || list[0])}>{recent ? m ? 'Resume module' : 'Continue learning' : m ? 'Start module' : 'Start learning'}<ArrowRight size={17} />
        </Link>
        <Link className="btn outline" to={rev}>
          <RotateCcw size={17} />{m ? 'Revise module' : 'Start revision'}</Link>
        {m && <>
          <Link className="btn" to={rev + '&format=all&read=1'}>
            <BookOpen size={17} />Read all</Link>
          <Link className="btn" to={rev + '&format=all&print=1'}>
            <Printer size={17} />Print module</Link>
        </>}</>}
        <Link className="btn outline" to={'/editor?subject=' + s.slug + '&module=' + (m?.number || 1)}>
          <Plus size={16} />New note</Link>
      </div>
    </section>
    {m ? <TopicList m={m} /> : s.modules.map(a => <Overview key={a.number} m={a} />)}
  </div>;
}
