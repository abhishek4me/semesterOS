import { useEffect, useState, useId } from 'react';
import { Modal } from './ui';
import { semesterOSPalette as colors } from './theme';
import 'katex/dist/katex.min.css';

export function MathText({ value, display = false }: {
  value: string;
  display?: boolean;
}) {
  const [html, set] = useState('');
  useEffect(() => {
    let live = true; import('katex').then(({ default: k }) => {
      if (live)
        set(k.renderToString(value, { displayMode: display, throwOnError: false, trust: false, maxSize: 30, maxExpand: 500 }));
    });
    return () => { live = false; };
  }, [value, display]);
  return html ? <span className="math" dangerouslySetInnerHTML={{ __html: html }} /> : <code>{value}</code>;
}

export function Syntax({ value, lang }: {
  value: string;
  lang: string;
}) {
  const [html, set] = useState(''), [copy, label] = useState('Copy');
  useEffect(() => {
    let live = true;
    import('highlight.js/lib/common').then(({ default: h }) => {
      if (live && h.getLanguage(lang))
        set(h.highlight(value, { language: lang }).value);
    });
    return () => { live = false; };
  }, [lang, value]);
  return <div className="codebox">
    <div className="between">
      <small>{lang || 'Code'}</small>
      <button onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          label('Copied');
        }
        catch {
          label('Select code to copy');
        }
      }}>{copy}</button>
    </div>
    <pre>{html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{value}</code>}</pre>
  </div>;
}

export function Diagram({ value }: {
  value: string;
}) {
  const id = 'diagram' + useId().replace(/\W/g, '');
  const [svg, set] = useState(''), [error, fail] = useState(false), [large, zoom] = useState(false);
  useEffect(() => {
    let live = true;
    async function draw() {
      if (/%%\{|^---|\bclick\s|<|(?:href|url)\s*[:(]/im.test(value.replace(/<[-=.]+>/g, '')))
        throw Error();
      const { default: mermaid } = await import('mermaid');
      if (!live)
        return;
      mermaid.initialize({
        startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: 'base', flowchart: { htmlLabels: false }, themeVariables: {
          fontFamily: 'Author,Quicksand,sans-serif', primaryColor: colors.pacific_blue[900], primaryBorderColor: colors.pacific_blue[300], primaryTextColor: colors.prussian_blue.DEFAULT, lineColor: colors.pacific_blue[300], secondaryColor: colors.mustard[900], tertiaryColor: colors.ghost_white[500]
        }
      });
      const { svg } = await mermaid.render(id, value);
      if (live)
        set(svg);
    }
    draw().catch(() => {
      if (live)
        fail(true);
    });
    return () => { live = false; };
  }, [value, id]);
  const title = value.split('\n').slice(1).join(' ').replace(/[\[\]]/g, ' ');
  const drawing = <span role="img" aria-label={title || value} dangerouslySetInnerHTML={{ __html: svg }} />;
  return error ? <div role="alert">Diagram unavailable. Check Mermaid syntax and remove raw HTML, links or configuration.<pre>{value}</pre>
  </div> : svg ? <>
    <button className="drawing" title="Expand diagram" onClick={() => zoom(true)}>{drawing}</button>{large && <Modal title="Diagram" close={() => zoom(false)}>{drawing}</Modal>}</> : <p role="status">Rendering diagram…</p>;
}
