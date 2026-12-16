import { parseYAML, stringifyYAML } from 'confbox/yaml';
import { marked } from 'marked';
import { splitSlides, type Meta } from './model.ts';
const validDate = (value: unknown) => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const positive = (n: number) => Number.isInteger(n) && n > 0;
export const imagePath = /^assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(png|jpe?g|webp|gif|avif)$/i;

export function parseTopic(raw: string) {
  const match = raw.replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!match)
    throw Error('Start with YAML metadata between two --- lines, followed by notes.');
  const meta = parseYAML<Meta>(match[1]);
  if (!meta || typeof meta !== 'object' || Array.isArray(meta))
    throw Error('Enter one YAML mapping at the start of your topic.');
  if (meta.demo != null && typeof meta.demo !== 'boolean')
    throw Error('demo must be true or false.');
  if (meta.exams != null && (Array.isArray(meta.exams) || typeof meta.exams !== 'object'))
    throw Error('exams must map slide numbers to question details.');
  for (const key of ['date', 'added', 'updated'] as const) {
    const value: unknown = meta[key];
    if (value instanceof Date)
      meta[key] = value.toISOString().slice(0, 10);
    if ((key === 'date' || value != null) && !validDate(meta[key]))
      throw Error(key + ' must be YYYY-MM-DD.');
  }
  if (typeof meta.id !== 'string' || !(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.id)) || meta.id in Object.prototype)
    throw Error('Use a unique lowercase id with letters, numbers and hyphens.');
  if (typeof meta.title !== 'string' || !meta.title.trim() || !positive(meta.module) || !positive(meta.order))
    throw Error('Enter a title, positive module number and order.');
  if (!['easy', 'medium', 'hard'].includes(meta.difficulty) || !['low', 'medium', 'high'].includes(meta.importance))
    throw Error('Use easy, medium or hard for difficulty and low, medium or high for importance.');
  if (!Array.isArray(meta.tags) || !meta.tags.every(v => typeof v === 'string') || typeof meta.published !== 'boolean' || (meta.minutes != null && !positive(meta.minutes)))
    throw Error('Check tags (list), minutes (positive integer) and published (true/false).');
  const slides = splitSlides(match[2]);
  const assets = new Set<string>();
  slides.forEach((slide, i) => {
    const fail = (message: string) => { throw Error('Slide ' + (i + 1) + ': ' + message); };
    if (!slide)
      fail('Add content or remove the extra slide separator.');
    marked.walkTokens(marked.lexer(slide), t => {
      if (t.type === 'image') {
        if (!imagePath.test(t.href) || !t.text.trim())
          fail('Use ![Description](assets/file.png) with a local image.');
        assets.add(t.href);
      }
      if (t.type === 'code') {
        const lines: string[] = t.text.trim().split('\n').filter(Boolean);
        if (t.lang === 'quiz' && (lines.length < 3 || lines.slice(1).filter(l => l.startsWith('* ')).length !== 1))
          fail('Quiz needs a question, two or more choices and one correct choice starting with * .');
        if (['flashcard', 'answer', 'steps', 'solution'].includes(t.lang || '') && lines.length < 2)
          fail('Add at least two lines to ' + t.lang + '.');
      }
      if (t.type === 'text' && /!\[.*\]\(/.test(t.raw))
        fail('Check image syntax.');
    });
  });
  for (const [key, e] of Object.entries(meta.exams || {})) {
    if (!e || String(Number(key)) !== key || !positive(Number(key)) || !slides[Number(key) - 1] || !['previous', 'model', 'repeated', 'important', 'numerical', 'question'].includes(e.kind))
      throw Error('Check exam type and slide number ' + key);
    if ((e.ai != null && typeof e.ai !== 'boolean') || (e.year != null && !positive(e.year)) || [e.month, e.courseCode, e.source].some(v => v != null && typeof v !== 'string') || [e.scheme, e.number].some(v => v != null && typeof v !== 'string' && typeof v !== 'number'))
      throw Error('Check exam values on slide ' + key);
    if (e.marks != null && !positive(e.marks))
      throw Error('Marks must be a positive number.');
    if (e.module != null && e.module !== meta.module)
      throw Error('Check exam module on slide ' + key);
    if (e.kind === 'previous' && (!e.year || !e.month || !e.courseCode || !e.number || !e.marks || e.module !== meta.module || !e.source || !e.scheme || e.ai))
      throw Error('Complete previous exam metadata on slide ' + key + ' and check the module.');
    if (e.kind === 'repeated' && !e.source)
      throw Error('Supply the sources for a repeated question.');
  }
  return { meta, slides, assets: [...assets] };
}
export const serialize = (meta: Meta, slides: string[]) => '---\n' + stringifyYAML(meta).trim() + '\n---\n\n' + slides.join('\n\n<!-- slide -->\n\n') + '\n';
