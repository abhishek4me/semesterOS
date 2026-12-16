import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Plus, Copy, Trash2, GripVertical, ImagePlus } from 'lucide-react';
import { day, heading, type Meta } from './model';
import { templates } from './templates';
import { parseTopic, imagePath } from './markdown';
import { bundle, database, fresh, output, picker, reorder, saveFolder, type Draft } from './draft';
import { useTerm, download, loadTopic, base, topics } from './data';
import { Loading } from './ui';
import { Slide } from './Slide';

export default function Editor() {
  const term = useTerm(), subjects = term.subjects, [params] = useSearchParams();
  const initial = subjects.find(s => s.slug === params.get('subject')) || subjects[0];
  const draftKey = 'term-' + term.number;
  const [d, set] = useState<Draft>(() => fresh(initial, Number(params.get('module')) || 1));
  const [ready, enable] = useState(false), [saved, status] = useState('Opening local draft…'), [message, tell] = useState(''), [error, fail] = useState('');
  const [idx, pick] = useState(0), [template, choose] = useState<keyof typeof templates>('Concept explanation');
  const [tags, tag] = useState(''), [drag, grab] = useState(-1);
  const source = useRef<HTMLTextAreaElement>(null), file = useRef<HTMLInputElement>(null), image = useRef<HTMLInputElement>(null);
  const { meta, slides, assets } = d, s = subjects.find(a => a.slug === meta.subject) || initial;
  const folder = 'content/' + s.folder + '/' + s.slug + '/module-' + meta.module;
  const value = slides[idx] || '', indices = slides.map((_, i) => i);
  const images = useMemo(() => Object.fromEntries(Object.entries(assets).map(([name, b]) => [name, URL.createObjectURL(b)])), [assets]);
  useEffect(() => () => Object.values(images).forEach(url => URL.revokeObjectURL(url)), [images]);
  function adopt(next: Draft) { set(next); tag(next.meta.tags.join(', ')); pick(0); tell(''); fail(''); }
  useEffect(() => {
    database<Draft>(draftKey).then(data => {
      if (data)
        adopt(data);
    }).catch(() => status('Local drafts unavailable')).finally(() => enable(true));
  }, []);
  useEffect(() => {
    if (!ready)
      return;
    let live = true;
    status('Saving draft…');
    database(draftKey, d).then(() => {
      if (live)
        status('Draft saved on this device');
    }).catch(() => {
      if (live)
        status('Save failed — export before leaving');
    });
    return () => { live = false; };
  }, [ready, d]);
  function change(delta: Partial<Meta>) { tell(''); set({ ...d, meta: { ...meta, ...delta } }); }
  function replace(v: string) { tell(''); set({ ...d, slides: slides.map((a, i) => i === idx ? v : a) }); }
  function insert(text: string) {
    const pos = source.current?.selectionStart ?? value.length;
    replace(value.slice(0, pos) + '\n\n' + text + '\n\n' + value.slice(pos));
    source.current?.focus();
  }
  function order(array: number[], next: number) { set(reorder(d, array)); pick(next); }
  function move(from: number, to: number) {
    if (from < 0 || from === to)
      return; indices.splice(from, 1); indices.splice(to, 0, from); order(indices, to); grab(-1);
  }
  function append() {
    const copy = reorder(d, [...indices.slice(0, idx + 1), -1, ...indices.slice(idx + 1)]);
    copy.slides[idx + 1] = templates[template];
    set(copy);
    pick(idx + 1);
  }
  async function task(fn: () => Promise<void>) {
    fail(''); tell('');
    try {
      await fn();
    }
    catch (e) {
      fail((e as Error).message);
    }
  }
  async function save(kind: string) {
    if (!s.modules.some(m => m.number === meta.module))
      throw Error('Choose a valid module.');
    const { markdown, filename, assets: required } = output(d);
    const conflict = topics.find(t => t.module === meta.module && t.subject === s.slug && t.id !== meta.id && (t.order === meta.order || t.filename === filename));
    if (meta.published && conflict)
      throw Error('Order or filename already used by ' + conflict.title + '. Choose another order.');
    if (kind === 'folder')
      await saveFolder(folder, d);
    else if (kind === 'zip') {
      const { zipSync } = await import('fflate');
      download(filename + '.zip', new Uint8Array(zipSync(await bundle(d))), 'application/zip');
    }
    else
      download(filename, markdown, 'text/markdown');
    tell((kind === 'folder' ? 'Saved to ' : 'Place ' + (kind === 'zip' ? 'the extracted files' : 'the file') + ' in ') + folder + '/ · ' + filename + (kind === 'md' && required.length ? ' · Copy images separately to assets/' : '') + (meta.published ? ' · Ready for Git.' : ' · Draft excluded from deployment.'));
  }
  function permission() { return !meta.title && slides.length === 1 && !Object.keys(assets).length && !value.trim().replace(/^#/, '') || confirm('Replace this local draft? Export it first if you need a copy.'); }
  async function imported(f: File) {
    if (!f || !permission())
      return;
    if (f.size > 2e6)
      throw Error('Please import a Markdown file smaller than 2 MB.');
    const { meta, slides } = parseTopic(await f.text());
    const subject = subjects.find(a => a.slug === meta.subject || a.code === meta.subject) || s;
    adopt({ meta: { ...meta, subject: subject.slug }, slides, filename: f.name, assets: {} });
  }
  async function edit(id: string) {
    const t = topics.find(t => t.id === id);
    if (!t || !permission())
      return;
    if (t.filename.endsWith('.mdx'))
      throw Error('Edit trusted MDX components in VS Code.');
    const deck = await loadTopic(t);
    const assets: Draft['assets'] = {};
    for (const [path, url] of Object.entries(deck.images)) {
      const res = await fetch(base + url);
      if (!res.ok)
        throw Error('Missing ' + path);
      assets[path] = await res.blob();
    }
    const { url, file, headings, kinds, assets: paths, filename, slides, ...meta } = t;
    adopt({ meta, slides: deck.slides, assets, filename });
  }
  if (!ready)
    return <Loading />;
  return <div className="stack editor">
    <div className="between wrap">
      <div>
        <h1>Notes editor</h1>
        <p aria-live="polite">{saved} · Changes stay local until published through Git.</p>
      </div>
      <div className="row wrap">
        <button className="outline" onClick={() => {
          if (permission())
            adopt(fresh(initial, Number(params.get('module')) || 1));
        }}>New draft</button>
        <button className="outline" onClick={() => file.current?.click()}>Import Markdown</button>
        <input hidden ref={file} type="file" accept=".md" onChange={e => {
          const f = e.target.files?.[0];
          if (f)
            task(() => imported(f)); e.target.value = '';
        }} />
      </div>
    </div>
    <section className="panel pad stack">
      <div className="fields">
        <label>Subject<select value={s.slug} onChange={e => {
          const subject = subjects.find(a => a.slug === e.target.value)!;
          change({ subject: subject.slug, module: 1, order: fresh(subject, 1).meta.order });
        }}>{subjects.map(a => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select>
        </label>
        <label>Module<select value={meta.module} onChange={e => change({ module: +e.target.value, order: fresh(s, +e.target.value).meta.order })}>{s.modules.map(a => <option key={a.number} value={a.number}>{a.number}. {a.name}</option>)}</select>
        </label>
        <label>Topic title<input placeholder="What did you learn?" value={meta.title} onChange={e => {
          const title = e.target.value;
          set({ ...d, meta: { ...meta, title }, slides: slides.map((a, i) => i === 0 && a === '# ' + meta.title ? '# ' + title : a) });
        }} />
        </label>
        <label>Order<input type="number" min="1" value={meta.order || ''} onChange={e => change({ order: +e.target.value })} />
        </label>
        <label>Date taught<input type="date" value={meta.date} onChange={e => change({ date: e.target.value })} />
        </label>
        <label>Difficulty<select value={meta.difficulty} onChange={e => change({ difficulty: e.target.value as Meta['difficulty'] })}>{['easy', 'medium', 'hard'].map(k => <option key={k}>{k}</option>)}</select>
        </label>
        <label>Importance<select value={meta.importance} onChange={e => change({ importance: e.target.value as Meta['importance'] })}>{['low', 'medium', 'high'].map(k => <option key={k}>{k}</option>)}</select>
        </label>
        <label>Tags<input value={tags} placeholder="Separate with commas" onChange={e => { tag(e.target.value); change({ tags: e.target.value.split(',').map(x => x.trim()).filter(Boolean) }); }} />
        </label>
      </div>
      <details>
        <summary>More options and published notes</summary>
        <div className="fields">
          <label>Stable topic ID<input value={meta.id} onChange={e => change({ id: e.target.value })} />
          </label>
          <label>Date added<input type="date" value={meta.added || meta.date} onChange={e => change({ added: e.target.value })} />
          </label>
          <label>Minutes (auto if empty)<input type="number" min="1" value={meta.minutes || ''} onChange={e => change({ minutes: +e.target.value || undefined })} />
          </label>
          <label>Edit a published note<select value="" onChange={e => task(() => edit(e.target.value))}>
            <option value="">Choose topic</option>{subjects.flatMap(a => a.modules.flatMap(m => m.topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)))}</select>
          </label>
        </div>
        <label className="row">
          <input type="checkbox" checked={!!meta.demo} onChange={e => change({ demo: e.target.checked })} />Demonstration content</label>
      </details>
    </section>
    <section className="panel pad stack">
      <div className="between wrap">
        <h2>Slide {idx + 1} of {slides.length}</h2>
        <div className="row wrap">
          <select aria-label="Slide template" value={template} onChange={e => choose(e.target.value as keyof typeof templates)}>{Object.keys(templates).map(k => <option key={k}>{k}</option>)}</select>
          <button className="primary" onClick={append}>
            <Plus size={16} />Add slide</button>
        </div>
      </div>
      <div className="strip">{slides.map((a, i) => <button key={i} draggable onDragStart={() => grab(i)} onDragOver={e => e.preventDefault()} onDrop={() => move(drag, i)} onDragEnd={() => grab(-1)} onClick={() => pick(i)} aria-pressed={idx === i}>
        <GripVertical size={16} />{i + 1}. {(heading(a) || 'Untitled').slice(0, 24)}</button>)}</div>
      <div className="row wrap">
        <button className="icon" aria-label="Move earlier" disabled={!idx} onClick={() => move(idx, idx - 1)}>
          <ArrowUp />
        </button>
        <button className="icon" aria-label="Move later" disabled={idx === slides.length - 1} onClick={() => move(idx, idx + 1)}>
          <ArrowDown />
        </button>
        <button onClick={() => order([...indices.slice(0, idx + 1), ...indices.slice(idx)], idx + 1)}>
          <Copy size={17} />Duplicate</button>
        <button disabled={slides.length === 1} onClick={() => {
          if (confirm('Delete this slide?'))
            order(indices.filter(i => i !== idx), Math.max(0, idx - 1));
        }}>
          <Trash2 size={17} />Delete</button>
      </div>
      <div className="edit-grid">
        <div className="stack">
          <h3>Markdown</h3>
          <div className="row wrap tools-edit">
            <button onClick={() => image.current?.click()}>
              <ImagePlus size={17} />Image</button>
            <input hidden type="file" ref={image} accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={e => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f)
                return;
              const path = 'assets/' + f.name.replace(/[^\w.-]/g, '-');
              if (!imagePath.test(path) || !f.type.startsWith('image/')) {
                fail('Choose a PNG, JPEG, GIF, AVIF or WebP image with a simple filename.');
                return;
              }
              if (assets[path] && !confirm('Replace ' + path + '?'))
                return;
              const alt = prompt('Describe the image for screen readers', f.name.split('.')[0]);
              if (!alt)
                return;
              fail('');
              set({ ...d, assets: { ...assets, [path]: f }, slides: slides.map((a, i) => i === idx && !slides.some(v => v.includes('(' + path + ')')) ? a + '\n\n![' + alt.replace(/[\[\]]/g, '') + '](' + path + ')' : a) });
            }} />
            <button onClick={() => insert(templates['Comparison table'].split('\n\n')[1])}>Table</button>
            <button onClick={() => insert('$$\na + b = c\n$$')}>Equation</button>
            <button onClick={() => insert(templates['Multiple-choice quiz'].split('\n\n')[1])}>Quiz</button>
            <button onClick={() => insert(templates.Flashcard.split('\n\n')[1])}>Flashcard</button>
          </div>
          <textarea ref={source} rows={14} aria-label="Markdown" value={value} onChange={e => replace(e.target.value)} />
          <small>{Object.keys(assets).length} attached images · {day()}</small>
        </div>
        <div className="stack">
          <h3>Live preview</h3>
          <div className="preview">
            <Slide key={idx} value={value} images={images} exam={meta.exams?.[idx + 1]} />
          </div>
        </div>
      </div>
    </section>
    <section className="panel pad stack">
      <h2>Export topic</h2>
      <label className="row">
        <input type="checkbox" checked={meta.published} onChange={e => change({ published: e.target.checked })} />Include in the next published build</label>
      <code>{folder}/</code>
      <div className="row wrap">
        <button className="primary" onClick={() => task(() => save('md'))}>Export Markdown</button>
        <button className="outline" onClick={() => task(() => save('zip'))}>Download ZIP</button>
        {picker && <button className="outline" onClick={() => task(() => save('folder'))}>Save to repository</button>}<Link className="text-link" to="/">Dashboard</Link>
      </div>
      {message && <p role="status">{message}</p>}</section>
    {error && <div role="alert">{error}</div>}
  </div>;
}
