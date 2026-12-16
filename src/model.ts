export interface Exam {
  kind: string;
  year?: number;
  month?: string;
  courseCode?: string;
  number?: string | number;
  marks?: number;
  module?: number;
  source?: string;
  scheme?: number | string;
  ai?: boolean;
}

export type Meta = {
  id: string;
  title: string;
  subject?: string;
  module: number;
  order: number;
  date: string;
  added?: string;
  updated?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  importance: 'low' | 'medium' | 'high';
  tags: string[];
  minutes?: number;
  demo?: boolean;
  published: boolean;
  exams?: Record<string, Exam>;
};

export type Topic = Meta & {
  subject: string;
  url: string;
  file: string;
  minutes: number;
  added: string;
  updated: string;
  slides: number;
  assets: string[];
  headings: string[];
  kinds: string[];
  filename: string;
};

export type Module = {
  number: number;
  name: string;
  url: string;
  syllabus: {
    id: string;
    title: string;
  }[];
  topics: Topic[];
};

export type Subject = {
  slug: string;
  name: string;
  code: string;
  abbr: string;
  credits: number;
  syllabusCredits?: string;
  icon: string;
  accent: string;
  url: string;
  modules: Module[];
  semester: number;
  folder: string;
};

export type Semester = {
  number: number;
  university: string;
  scheme: number;
  programme: string;
  graduation: number;
  subjects: Subject[];
};

export type Entry = {
  group: string;
  title: string;
  text: string;
  url: string;
  context: string;
};
export const formats = {
  quick: 'Quick revision', all: 'Complete notes', definition: 'Definitions', formula: 'Formulas', diagram: 'Diagrams', table: 'Comparison tables',
  algorithm: 'Algorithms', short: 'Short questions · 3 marks', long: 'Long questions · 9 marks', question: 'Exam questions',
  previous: 'Previous university questions', model: 'Model papers', repeated: 'Repeated questions', important: 'Important points', numerical: 'Solved problems',
  flashcard: 'Flashcards', quiz: 'Quizzes', summary: 'One-page summaries'
};
export const slugify = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const percent = (a: number, b: number) => b ? Math.round(100 * a / b) : 0;
export const day = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
export const separator = '\n\n<!-- slide -->\n\n';

export function splitSlides(source: string) {
  const result = [''];
  let fence = '';
  for (const line of source.replace(/\r/g, '').split('\n')) {
    if (!fence && /^\s*<!--\s*slide\s*-->\s*$/.test(line)) {
      result.push('');
      continue;
    }
    const tick = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (tick && !fence)
      fence = tick;
    else if (tick?.startsWith(fence) && line.trim() === tick)
      fence = '';
    result[result.length - 1] += line + '\n';
  }
  if (fence)
    throw Error('Close the ' + fence + ' code block.');
  return result.map(s => s.trim());
}

export function heading(s: string) { return s.match(/^#{1,6}\s+(.+)$/m)?.[1]?.replace(/[*_`]/g, '') || ''; }

export function classify(s: string, e?: Exam) {
  const h = heading(s).toLowerCase();
  const keys = ['all'];
  if (/quick revision|summary|recap/.test(h))
    keys.push('quick', 'summary');
  if (/definition|what is|what are/.test(h))
    keys.push('definition');
  if (/\$.*\$|^\$\$|^~~~math|^```math/m.test(s))
    keys.push('formula');
  if (/!\[|(?:```|~~~)(?:mermaid|steps|diagram)/.test(s))
    keys.push('diagram');
  if (/\|\s*:?-+/.test(s))
    keys.push('table');
  if (/algorithm/.test(h))
    keys.push('algorithm');
  if (/numerical|worked example/.test(h))
    keys.push('numerical');
  if (/(?:```|~~~)flashcard|^<Flashcard>/m.test(s))
    keys.push('flashcard');
  if (/(?:```|~~~)quiz/.test(s))
    keys.push('quiz');
  if (/important|exam/.test(h))
    keys.push('important');
  if (/question/.test(h) || e)
    keys.push('question');
  if (e) {
    keys.push(e.kind);
    if (e.marks === 3)
      keys.push('short');
    if (e.marks === 9)
      keys.push('long');
  }
  return [...new Set(keys)].join(' ');
}
