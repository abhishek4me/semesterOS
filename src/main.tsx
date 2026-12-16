import { Component, type ReactNode, lazy, Suspense, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { LayoutDashboard, Bookmark, Settings, Sun, Moon, Monitor, Search, ChevronDown, Plus, Layers, RotateCcw, Check } from 'lucide-react';
import { Store, Current, useStore, base, subjects, modules, topics, owner, terms, useProgress, useTerm } from './data';
import Dashboard, { Directory } from './Dashboard';
import { Loading, TopicLink, Mark } from './ui';
import './assets/fonts/active.css';
import './styles.css';
const Course = lazy(() => import('./Course'));
const Viewer = lazy(() => import('./Viewer'));
const Revision = lazy(() => import('./Revision'));
const Editor = lazy(() => import('./Editor'));
const Find = lazy(() => import('./Find'));
const Preferences = lazy(() => import('./Preferences'));
const links = [['/', 'Dashboard', LayoutDashboard], ['/subjects', 'Subjects', Layers], ['/revision', 'Revision', RotateCcw], ['/bookmarks', 'Bookmarks', Bookmark]] as const;
class WorkspaceBoundary extends Component<{
  children: ReactNode;
}, {
  failed: boolean;
}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed)
      return <main className="shell">
        <h1>Unable to open the workspace</h1>
        <p>Check your connection and browser storage permissions. Saved drafts and progress stay on this device.</p>
        <button className="primary" onClick={() => window.location.reload()}>Reload workspace</button>
      </main>;
    return this.props.children;
  }
}

function Bookmarks() {
  const sem = useTerm(), { get } = useProgress();
  const list = topics.filter(t => owner(t.url).semester === sem.number && get(t).marked);
  return <>
    <h1>Bookmarks</h1>
    <section className="panel pad">{list.length ? list.map(t => <div className="between item" key={t.id}>
      <TopicLink t={t} />
      <Mark t={t} />
    </div>) : <p>Bookmark a topic with the ribbon icon or press B while studying.</p>}</section>
  </>;
}

function App() {
  const location = useLocation(), path = location.pathname.replace(/\/+$/, '') || '/', go = useNavigate();
  const store = useStore(), [modal, open] = useState(''), [menu, setMenu] = useState('');
  const [term, select] = useState(Number(localStorage.getItem('term')) || 6);
  const sem = terms.find(t => t.number === (owner(path)?.semester || term)) || terms[0];
  const s = subjects.find(a => a.url === path), m = modules.find(a => a.url === path), t = topics.find(a => a.url === path);
  const [theme, setTheme] = useState(localStorage.getItem('semester-theme') || 'system');
  const [update, setUpdate] = useState<ServiceWorker>();
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => { document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme; };
    sync();
    localStorage.setItem('semester-theme', theme);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [theme]);
  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(base + 'sw.js').then(reg => {
        if (reg.waiting)
          setUpdate(reg.waiting);
        reg.onupdatefound = () => {
          const w = reg.installing;
          if (w)
            w.onstatechange = () => {
              if (w.state === 'installed' && navigator.serviceWorker.controller)
                setUpdate(w);
            };
        };
        const refresh = () => {
          if (document.visibilityState === 'visible')
            reg.update().catch(() => { });
        };
        document.addEventListener('visibilitychange', refresh);
      }).catch(() => open('offline-error'));
    }
    function keyboard(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open('search');
        setMenu('');
      }
      if (e.key === 'Escape')
        setMenu('');
    }
    const outside = (e: MouseEvent) => {
      if (!header.current?.contains(e.target as Node))
        setMenu('');
    };
    document.addEventListener('click', outside);
    addEventListener('keydown', keyboard);
    return () => { removeEventListener('keydown', keyboard); document.removeEventListener('click', outside); };
  }, []);
  useEffect(() => {
    open('');
    setMenu('');
    window.scrollTo(0, 0);
    document.title = (t?.title || m?.name || s?.name || links.find(l => l[0] === path)?.[1] || (path === '/editor' ? 'Notes editor' : 'Workspace')) + ' · SemesterOS';
    localStorage.setItem('term', String(sem.number));
    select(sem.number);
    if (m || s)
      store.update(p => ({ ...p, lastPath: path }));
  }, [path, sem.number]);
  const switchMenu = (key: string) => setMenu(menu === key ? '' : key);
  const nav = links.map(([url, name, Glyph]) => <Link key={url} to={url} aria-current={(path === url || (url === '/subjects' && path.startsWith('/subjects/'))) ? 'page' : undefined}>
    <Glyph size={18} />{name}</Link>);
  const close = () => open('');
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  return <Store.Provider value={store}>
    <Current.Provider value={sem}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <header ref={header} className="no-print">
        <div className="shell top">
          <Link to="/" className="brand">
            <img src={base + 'mark.svg'} alt="" />Semester<span>OS</span>
          </Link>
          <div className="drop">
            <button className="term" aria-expanded={menu === 'term'} onClick={() => switchMenu('term')}>
              <span>Semester {sem.number}</span>
              <ChevronDown size={15} />
            </button>
            {menu === 'term' && <div className="popover">{terms.map(a => <button key={a.number} onClick={() => { select(a.number); go('/'); setMenu(''); }}>Semester {a.number}{a === sem && <Check size={17} />}</button>)}<small>KTU · {sem.scheme} Scheme</small>
            </div>}</div>
          <nav className="topnav">{nav}</nav>
          <div className="tools row">
            <button className="search-btn" aria-label="Search" onClick={() => open('search')}>
              <Search size={18} />
              <span>Search</span>
              <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
            </button>
            <div className="drop">
              <button className="icon" aria-label="Change theme" title={'Theme · ' + theme} aria-expanded={menu === 'theme'} onClick={() => switchMenu('theme')}>
                <ThemeIcon />
              </button>
              {menu === 'theme' && <div className="popover right">{['light', 'dark', 'system'].map((v, i) => {
                const Glyph = [Sun, Moon, Monitor][i];
                return <button key={v} onClick={() => { setTheme(v); setMenu(''); }}>
                  <Glyph size={17} />{v}{theme === v && <Check size={16} />}</button>;
              })}</div>}</div>
            <button className="icon" aria-label="Settings" onClick={() => { open('settings'); setMenu(''); }}>
              <Settings />
            </button>
          </div>
        </div>
      </header>
      <main className={'shell ' + (t || path === '/editor' ? 'wide' : '')} id="main" tabIndex={-1}>
        {store.warning && <div role="alert">{store.warning}</div>}
        {update && <div className="notice no-print between">Update ready. Export any unsaved changes first.<button onClick={() => {
          if (confirm('Reload now? Check your draft has finished saving.')) {
            navigator.serviceWorker.addEventListener('controllerchange', () => locationReload(), { once: true });
            update.postMessage('activate');
          }
        }}>Update now</button>
        </div>}
        {modal === 'offline-error' && <div role="alert">Offline setup failed. Reconnect and reload.</div>}
        <Suspense fallback={<Loading />}>
          <motion.div key={path + sem.number} initial={{ opacity: .65, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }}>
            {path === '/' ? <Dashboard /> : path === '/subjects' ? <Directory /> : path === '/bookmarks' ? <Bookmarks /> : path === '/editor' ? <Editor /> : path === '/revision' ? <Revision /> : s || m ? <Course s={s || owner(path)} m={m} /> : t ? <Viewer t={t} /> : <>
              <h1>Page unavailable</h1>
              <Link to="/">Back to dashboard</Link>
            </>}
          </motion.div>
        </Suspense>
      </main>
      <footer className="shell no-print">SemesterOS · Learn daily. Revise effortlessly.<span>KTU · {sem.scheme} Scheme</span>
      </footer>
      <nav className="bottom no-print">{nav}<Link to="/editor">
        <Plus size={19} />New note</Link>
      </nav>
      <Suspense fallback={null}>{modal === 'search' && <Find close={close} />}{modal === 'settings' && <Preferences close={close} />}</Suspense>
    </Current.Provider>
  </Store.Provider>;
}

function locationReload() { window.location.reload(); }
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user">
  <BrowserRouter basename={base}>
    <WorkspaceBoundary>
      <App />
    </WorkspaceBoundary>
  </BrowserRouter>
</MotionConfig>);
