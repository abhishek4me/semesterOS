import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Monitor, Network, ChartColumn, Cpu, Lightbulb, ShieldAlert, BookOpen, Bookmark, X, ChevronRight } from 'lucide-react';
import { useProgress, owner, parentOf } from './data';
import type { Subject, Topic } from './model';

export function Icon({ s }: {
  s: Subject;
}) {
  const Glyph = ({ Monitor, Network, ChartColumn, Cpu, Lightbulb, ShieldAlert } as Record<string, typeof BookOpen>)[s.icon] || BookOpen;
  return <span className="tile" style={{ color: 'var(--' + s.accent + ')' }}>
    <Glyph size={24} />
  </span>;
}

export function Bar({ value }: {
  value: number;
}) {
  return <div className="track" role="progressbar" aria-label="Progress" aria-valuenow={value}>
    <span style={{ width: value + '%' }} />
  </div>;
}

export function Mark({ t }: {
  t: Topic;
}) {
  const { get, patch } = useProgress(), marked = !!get(t).marked;
  return <button aria-label={marked ? 'Remove bookmark' : 'Bookmark topic'} title={marked ? 'Remove bookmark' : 'Bookmark topic'} className="icon" aria-pressed={marked} onClick={() => patch(t, { marked: !marked })}>
    <Bookmark fill={marked ? 'currentColor' : 'none'} />
  </button>;
}

export function Crumbs({ urls }: {
  urls: [
    string,
    string
  ][];
}) {
  return <nav className="crumbs no-print">
    <Link to="/">Dashboard</Link>{urls.map(([to, name]) => <span key={to}>
      <ChevronRight size={15} />
      <Link to={to}>{name}</Link>
    </span>)}</nav>;
}

export function TopicLink({ t }: {
  t: Topic;
}) {
  const { resume } = useProgress();
  return <Link className="row grow" to={resume(t)}>
    <Icon s={owner(t.url)} />
    <span className="grow">
      <strong>{t.title}</strong>
      <small>{owner(t.url).abbr} · Module {parentOf(t).number} · {t.slides} slides {t.demo ? ' · Demo' : ''}</small>
    </span>
  </Link>;
}

export function Modal({ title, close, children }: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!; el.showModal(); el.querySelector<HTMLInputElement>('input[aria-label="Search notes"]')?.focus();
    return () => el.close();
  }, []);
  return <dialog ref={ref} onCancel={close} aria-label={title} onClick={e => {
    if (e.target === e.currentTarget)
      close();
  }}>
    <div className="dialog-inner">
      <div className="between">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>{children}</div>
  </dialog>;
}

export function Loading() { return <div className="skeleton" role="status">Loading…</div>; }
export const blank = 'No notes added yet. New topics will appear here as the semester progresses.';
