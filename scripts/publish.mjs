// Commit only changed, published notes and their referenced images.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { generate } from './content.mjs';
import { parseTopic } from '../src/markdown.ts';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trimEnd();
}
const names = (...args) => git(...args).split('\0').filter(Boolean);
const stop = message => { console.error(message); process.exit(1); };
const { publish, semesters } = generate();
if (git('branch', '--show-current') !== 'main')
  stop('Switch to main before publishing notes.');
if (git('diff', '--cached', '--name-only'))
  stop('Your staging area has changes. Commit or unstage them separately first.');
const remote = git('remote', 'get-url', 'origin');
git('fetch', 'origin', 'main');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main'))
  stop('Local main differs from origin/main. Review and sync your commits first.');
const allowed = new Set(publish);
const changed = [...names('diff', '--name-only', '--no-renames', '-z', 'HEAD', '--', 'content'), ...names('ls-files', '--others', '--exclude-standard', '-z', '--', 'content')];
const topics = semesters.flatMap(s => s.subjects.flatMap(a => a.modules.flatMap(m => m.topics)));
const files = [];
for (const f of changed) {
  if (!allowed.has(f)) {
    // A rename is safe only when the original ID is still present in a published file.
    if (!fs.existsSync(f) && /\.mdx?$/.test(f)) {
      const previous = parseTopic(git('show', 'HEAD:' + f));
      if (topics.some(t => t.id === previous.meta.id)) {
        files.push(f);
        continue;
      }
      stop('A topic was removed. Review and commit the deletion manually: ' + f);
    }
    if (f.endsWith('module.json') || f.endsWith('subject.json') || f.endsWith('semester.json'))
      stop('Review and commit the curriculum configuration separately before publishing.');
    console.log('Skipping', f);
    continue;
  }
  if (!/^content\/semester-\d+\/[a-z0-9-]+\/module-\d+\/(?:assets\/)?[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(f))
    stop('Use a simple file name: ' + f);
  const bytes = fs.readFileSync(f);
  if (/(?:-----BEGIN [^\n]*PRIVATE KEY|gh[pousr]_[\w]{20}|github_pat_|AKIA[A-Z0-9]{16}|sk-[a-zA-Z0-9_-]{24}|(?:password|api[_-]?key|secret|token)\s*[:=]\s*["']?\S{8,})/i.test(bytes.toString()))
    stop('Possible secret found. Check ' + f);
  if (f.includes('/assets/') && !/^(89504e470d0a1a0a|ffd8ff|47494638|52494646|.{8}66747970)/.test(bytes.subarray(0, 16).toString('hex')))
    stop('Expected image data in ' + f);
  files.push(f);
}
if (!files.length) {
  console.log('No published note changes.');
  process.exit(0);
}
console.log('Publishing only the following files:\n' + files.join('\n'));
if (process.argv.includes('--dry-run'))
  process.exit(0);
git('add', '--', ...files);
const titles = topics.filter(t => files.some(f => f.endsWith('/' + t.filename))).map(t => t.title);
git('commit', '-m', 'Update study notes — ' + (titles.join(', ').slice(0, 100) || 'module assets'), '--', ...files);
git('push', 'origin', 'main');
const repo = remote.match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/);
console.log(repo ? 'Follow deployment at https://github.com/' + repo[1] + '/actions' : 'Pushed notes to origin/main.');
