import fs from 'node:fs';
import {resolve} from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { semesterOSPalette, roles } from '../src/theme.ts';
import { classify, heading, slugify } from '../src/model.ts';
import { parseTopic } from '../src/markdown.ts';
const dirs = p => fs.readdirSync(p, { withFileTypes: true }).filter(x => x.isDirectory() && !x.name.startsWith('.')).map(x => x.name);
const read = p => fs.readFileSync(p, 'utf8');
const write = (p, v) => { fs.mkdirSync(p.slice(0, p.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(p, v); };
const hash = v => createHash('sha256').update(v).digest('hex').slice(0, 16);
const order = (a, b) => a.order - b.order;
const config = (path, keys) => {
  try {
    const obj = JSON.parse(read(path));
    for (const key of keys.split(' '))
      if (!obj[key])
        throw Error('Missing ' + key);
    return obj;
  }
  catch (e) {
    throw Error(path + ': ' + e.message);
  }
};

function theme() {
  const palette = Object.entries(semesterOSPalette).flatMap(([name, shades]) => Object.entries(shades).map(([shade, hex]) => '--color-' + name + (shade === 'DEFAULT' ? '' : '-' + shade) + ':' + hex + ';')).join('\n');
  const vars = i => Object.entries(roles).map(([k, v]) => '--' + k + ':var(--color-' + v[i] + ');').join('\n');
  write('src/generated/theme.css', '@theme static {\n' + palette + '\n}\n:root{' + vars(0) + '}\n:root[data-theme=dark]{' + vars(1) + '}\n@media print{:root[data-theme]{' + vars(0) + '}}\n@theme inline {\n' + Object.keys(roles).map(k => '--color-' + k + ':var(--' + k + ');').join('\n') + '}');
  const base = 'src/assets/fonts/';
  const hasAuthor = ['', 'Italic'].every(s => fs.existsSync(base + 'Author-Variable' + s + '.woff2'));
  const face = (name, file, range, style = 'normal') => '@font-face{font-family:' + name + ';font-style:' + style + ';font-weight:' + range + ';font-display:swap;src:url("./' + file + '.woff2") format("woff2")}\n';
  write(base + 'active.css', face('Quicksand', 'Quicksand-Variable', '300 700') + (hasAuthor ? face('Author', 'Author-Variable', '200 700') + face('Author', 'Author-VariableItalic', '200 700', 'italic') : ''));
  fs.copyFileSync(base + 'OFL.txt', 'public/OFL.txt');
}

export function generate() {
  const ids = new Set(), search = [], publish = [], files = new Map();
  const semesters = dirs('content').filter(f => /^semester-\d+$/.test(f)).map(folder => {
    const root = 'content/' + folder, sem = config(root + '/semester.json', 'number programme university scheme graduation');
    if (folder !== 'semester-' + sem.number)
      throw Error(root + ': check semester number');
    sem.subjects = dirs(root).map(slug => {
      const dir = root + '/' + slug, s = config(dir + '/subject.json', 'order name code abbr credits accent icon');
      if (slugify(slug) !== slug || !Object.hasOwn(roles, s.accent))
        throw Error(dir + ': check folder and accent');
      const url = '/subjects/' + (sem.number === 6 ? '' : folder + '/') + slug;
      Object.assign(s, { slug, url, semester: sem.number, folder });
      search.push({ group: 'Subjects', title: s.name, text: s.code + ' ' + s.abbr, url, context: s.code });
      s.modules = dirs(dir).filter(m => /^module-\d+$/.test(m)).map(part => {
        const path = dir + '/' + part, m = config(path + '/module.json', 'number name syllabus');
        if (part !== 'module-' + m.number || !Array.isArray(m.syllabus) || m.syllabus.some(t => !t.id || !t.title) || new Set(m.syllabus.map(t => t.id)).size !== m.syllabus.length)
          throw Error(path + ': invalid number or syllabus checklist');
        m.url = url + '/' + part;
        search.push({ group: 'Modules', title: m.name, text: s.code + ' Module ' + m.number, url: m.url, context: s.name + ' · Module ' + m.number });
        m.topics = [];
        const orders = new Set();
        for (const filename of fs.readdirSync(path).filter(f => /\.mdx?$/.test(f))) {
          const source = path + '/' + filename;
          try {
            if (fs.lstatSync(source).isSymbolicLink())
              throw Error('Links are not allowed');
            const { meta: t, slides, assets } = parseTopic(read(source));
            if (ids.has(t.id))
              throw Error('Duplicate id ' + t.id);
            ids.add(t.id);
            if (t.module !== m.number || (t.subject && ![s.code, slug].includes(t.subject)))
              throw Error('Subject or module does not match folder');
            if (!t.published)
              continue;
            if (orders.has(t.order))
              throw Error('Duplicate order ' + t.order);
            orders.add(t.order);
            if (Object.values(t.exams || {}).some(e => e.kind === 'previous' && e.courseCode !== s.code))
              throw Error('Incorrect examination course code');
            if (m.syllabus.length && !m.syllabus.some(item => item.id === t.id))
              throw Error('Use an id from the syllabus checklist');
            const topicUrl = m.url + '/' + (slugify(t.title) || t.id);
            if (m.topics.some(a => a.url === topicUrl))
              throw Error('Duplicate topic URL');
            const images = {};
            for (const a of assets) {
              const file = path + '/' + a;
              if (!fs.existsSync(file) || fs.realpathSync(file) !== resolve(fs.realpathSync(path), a))
                throw Error('Missing or unsafe image ' + a);
              const buf = fs.readFileSync(file), target = 'library/' + hash(buf) + '-' + a.slice(7);
              files.set(target, buf);
              images[a] = target;
              publish.push(file);
            }
            const json = JSON.stringify({ slides, images, trusted: filename.endsWith('.mdx') });
            const file = 'library/' + hash(json) + '.json';
            files.set(file, json);
            publish.push(source);
            const headings = slides.map((v, i) => heading(v) || 'Slide ' + (i + 1));
            const context = s.abbr + ' · Module ' + m.number;
            search.push({ group: 'Topics', title: t.title, text: t.tags.join(' '), url: topicUrl, context });
            slides.forEach((v, i) => search.push({ group: 'Slides', title: headings[i], text: v.replace(/^[#]+ .*$/m, '').replace(/[*#`|]/g, ' ') + ' ' + Object.values(t.exams?.[i + 1] || {}).join(' '), url: topicUrl + '?slide=' + (i + 1), context: t.title + ' · ' + (i + 1) }));
            m.topics.push({ ...t, subject: slug, added: t.added || t.date, updated: t.updated || t.added || t.date, url: topicUrl, minutes: t.minutes || Math.max(1, Math.ceil(slides.join(' ').split(/\s+/).length / 180)), slides: slides.length, headings, kinds: slides.map((v, i) => classify(v, t.exams?.[i + 1])), assets: Object.values(images), file, filename });
          }
          catch (e) {
            throw Error(source + ' — ' + e.message);
          }
        }
        m.topics.sort((a, b) => m.syllabus.length ? m.syllabus.findIndex(t => t.id === a.id) - m.syllabus.findIndex(t => t.id === b.id) : order(a, b));
        return m;
      }).sort((a, b) => a.number - b.number);
      return s;
    }).sort(order);
    return sem;
  }).sort((a, b) => b.number - a.number);
  if (!semesters.length)
    throw Error('No semester directories found');
  const index = JSON.stringify(search), searchFile = 'library/search-' + hash(index) + '.json';
  files.set(searchFile, index);
  fs.rmSync('public/library', { recursive: true, force: true });
  for (const [name, body] of files)
    write('public/' + name, body);
  theme();
  write('src/generated/catalog.json', JSON.stringify({ semesters, searchFile }));
  console.log('Validated ' + search.filter(x => x.group === 'Subjects').length + ' subjects, ' + search.filter(x => x.group === 'Modules').length + ' modules, ' + search.filter(x => x.group === 'Topics').length + ' published topics and ' + search.filter(x => x.group === 'Slides').length + ' slides.');
  return { publish: [...new Set(publish)], semesters };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  generate();
