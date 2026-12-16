import fs from 'node:fs';
import { createHash } from 'node:crypto';
// Every known path gets a static HTML entry. Assets stay rooted at the Vite base.

export function emitPages(base) {
  const dist = 'dist/';
  if (!fs.existsSync(dist + 'index.html'))
    return;
  const { semesters, searchFile } = JSON.parse(fs.readFileSync('src/generated/catalog.json', 'utf8'));
  const routes = ['/subjects', '/bookmarks', '/revision', '/editor'];
  for (const sem of semesters)
    for (const s of sem.subjects) {
      routes.push(s.url);
      for (const m of s.modules)
        routes.push(m.url, ...m.topics.map(t => t.url));
    }
  const paths = fs.readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter(f => fs.statSync(dist + f).isFile()).map(f => f.replaceAll('\\', '/'));
  const shell = paths.filter(f => !f.startsWith('library/') && !f.endsWith('.map') && !/\.(ttf|woff)$/.test(f));
  shell.push(searchFile);
  const template = fs.readFileSync('scripts/worker.js', 'utf8');
  const version = createHash('sha256').update(template).update(base);
  for (const file of shell)
    version.update(fs.readFileSync(dist + file));
  fs.writeFileSync(dist + 'sw.js', template.replace('__VERSION__', version.digest('hex').slice(0, 18)).replace('__SHELL__', JSON.stringify(shell)).replace('__LIBRARY__', JSON.stringify(paths.filter(f => f.startsWith('library/')))));
  for (const route of routes) {
    fs.mkdirSync('dist' + route, { recursive: true });
    fs.copyFileSync(dist + 'index.html', 'dist' + route + '/index.html');
  }
  fs.copyFileSync(dist + 'index.html', dist + '404.html');
  fs.writeFileSync(dist + '.nojekyll', '');
}
