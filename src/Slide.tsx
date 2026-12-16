import { lazy, memo, Suspense, useMemo, useState, type ReactNode } from 'react';
import { marked, type Token } from 'marked';
import DOMPurify from 'dompurify';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { base, type Deck } from './data';
import { heading, type Exam } from './model';
import { Modal } from './ui';
const Diagram = lazy(() => import('./Rich').then(m => ({ default: m.Diagram })));
const Syntax = lazy(() => import('./Rich').then(m => ({ default: m.Syntax })));
const MathText = lazy(() => import('./Rich').then(m => ({ default: m.MathText })));

function Reveal({ kind, lines }: {
  kind: string;
  lines: string[];
}) {
  const [open, set] = useState(false);
  return <section className={'reveal ' + kind}>
    <button className="between full" aria-expanded={open} onClick={() => set(!open)}>{lines[0]}{kind === 'flashcard' ? <RotateCcw size={19} /> : <ChevronDown size={20} />}</button>
    <p className={open ? 'expand' : 'print-only'}>{lines.slice(1).join('\n')}</p>
  </section>;
}

function Steps({ lines, diagram }: {
  lines: string[];
  diagram: boolean;
}) {
  const [n, set] = useState(1);
  return <div>
    <ol className={diagram ? 'steps' : ''}>{lines.map((v, i) => <li key={i} className={i < n ? 'expand' : 'print-only'}>{v}</li>)}</ol>
    <button className="outline no-print" onClick={() => set(n >= lines.length ? 1 : n + 1)}>{n >= lines.length ? 'Restart' : 'Reveal next step'} · {n}/{lines.length}</button>
  </div>;
}

function Quiz({ lines, score }: {
  lines: string[];
  score?: (correct: boolean) => void;
}) {
  const [answer, set] = useState(0);
  const correct = lines.findIndex((v, i) => i > 0 && v.startsWith('* '));
  return <section className="quiz stack">
    <strong>{lines[0]}</strong>{lines.slice(1).map((v, i) => <button key={i} className={answer === i + 1 ? (correct === answer ? 'correct' : 'wrong') : 'outline'} aria-pressed={answer === i + 1} onClick={() => { set(i + 1); score?.(i + 1 === correct); }}>{String.fromCharCode(i + 65)}. {v.replace(/^\* /, '')}</button>)}
    <div aria-live="polite">{answer ? answer === correct ? 'Correct!' : 'Try again. Check the explanation and choose another option.' : ''}</div>
    <span className="print-only">Answer {String.fromCharCode(correct + 64)}</span>
  </section>;
}

function Figure({ src, alt }: {
  src: string;
  alt: string;
}) {
  const [open, set] = useState(false);
  const image = <img loading="lazy" src={src} alt={alt} />;
  return src ? <>
    <button className="image" title="Expand image" onClick={() => set(true)}>{image}</button>{open && <Modal title={alt} close={() => set(false)}>{image}</Modal>}</> : <span role="alert">Missing image · {alt}</span>;
}

function Prose({ token, images }: {
  token: Token;
  images: Deck['images'];
}) {
  const html = useMemo(() => DOMPurify.sanitize(marked.parser([token]), {
    ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'strong', 'em', 'del', 'blockquote', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'th', 'tr', 'td', 'pre', 'code', 'hr', 'br', 'img', 'input'],
    ALLOWED_ATTR: ['href', 'alt', 'src', 'align', 'start', 'type', 'checked', 'disabled'], ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(https?:\/\/|mailto:|#|assets\/)/i
  }), [token]);
  // Replace image nodes with local, verified assets. Raw HTML is removed before parsing.
  const nodes = useMemo(() => {
    const doc = document.createElement('template');
    doc.innerHTML = html;
    for (const img of doc.content.querySelectorAll('img')) {
      const name = img.getAttribute('src') || '', path = images[name];
      if (path)
        img.src = path.startsWith('blob:') ? path : base + path;
      else
        img.removeAttribute('src');
      img.loading = 'lazy';
    }
    return doc.innerHTML;
  }, [html, images]);
  return <div className={token.type === 'table' ? 'tablebox' : ''} dangerouslySetInnerHTML={{ __html: nodes }} />;
}
type Props = {
  value: string;
  images: Deck['images'];
  trusted?: boolean;
  exam?: Exam;
  score?: (index: number, correct: boolean) => void;
};

function blocks(raw: string, trusted: boolean) {
  // A constrained MDX dialect allows registered components, never expressions or imports.
  const source = trusted ? raw.replace(/^<(Flashcard|Answer|Steps)>\n([\s\S]+?)\n<\/\1>$/gm, (_, name, value) => '~~~' + name.toLowerCase() + '\n' + value + '\n~~~') : raw;
  const tokens = marked.lexer(source);
  marked.walkTokens(tokens, t => {
    if (t.type === 'html') {
      Object.assign(t, { text: '', raw: '' });
    }
  });
  return tokens.filter(t => t.type !== 'space');
}
export const Slide = memo(function Slide({ value, images, trusted = false, exam, score }: Props) {
  const tokens = useMemo(() => blocks(value, trusted), [value, trusted]);
  const h = heading(value).toLowerCase();
  function render(t: Token, i: number): ReactNode {
    if (t.type === 'code') {
      const k = t.lang || '', lines = t.text.trim().split('\n').filter(Boolean);
      if (k === 'answer' || k === 'flashcard')
        return <Reveal kind={k} lines={lines} />;
      if (k === 'quiz')
        return <Quiz lines={lines} score={ok => score?.(i, ok)} />;
      if (k === 'steps' || k === 'solution')
        return <Steps lines={lines} diagram={k === 'steps'} />;
      if (k === 'mermaid')
        return <Diagram value={t.text} />;
      if (k === 'math')
        return <MathText value={t.text} display />;
      return <Syntax value={t.text} lang={k} />;
    }
    if (t.type === 'paragraph') {
      const first = t.tokens?.[0];
      if (first?.type === 'image' && t.tokens?.length === 1) {
        const path = images[first.href];
        return <Figure src={path ? (path.startsWith('blob:') ? path : base + path) : ''} alt={first.text} />;
      }
      const match = t.raw.trim().match(/^\$\$([\s\S]+)\$\$$/);
      if (match)
        return <MathText display value={match[1]} />;
      if (/\$[^$\n]+\$/.test(t.raw) && !t.raw.includes('`'))
        return <div>{t.raw.split(/(\$[^$\n]+\$)/g).map((v, j) => j % 2 ? <MathText key={j} value={v.slice(1, -1)} /> : <span key={j} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parseInline(v, { async: false }), { ALLOWED_TAGS: ['strong', 'em', 'code'] }) }} />)}</div>;
    }
    return <Prose token={t} images={images} />;
  }
  return <article className={'prose ' + (/mistake/.test(h) ? 'mistake' : /definition/.test(h) ? 'definition' : /important|exam/.test(h) ? 'important' : '')}>
    {exam && <div className="notice">{exam.ai ? 'AI-generated practice ' : ''}{[exam.kind, exam.month, exam.year, exam.courseCode, exam.number && 'Q' + exam.number, exam.marks && exam.marks + ' marks', exam.module && 'Module ' + exam.module, exam.scheme && exam.scheme + ' scheme', exam.source].filter(Boolean).join(' · ')}</div>}
    {tokens.map((t, i) => <Suspense key={i} fallback={<small>Loading…</small>}>{render(t, i)}</Suspense>)}</article>;
});
