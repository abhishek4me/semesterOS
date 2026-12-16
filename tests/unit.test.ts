import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { classify, percent, splitSlides, type Meta, type Semester } from '../src/model';
import { parseTopic, serialize } from '../src/markdown';
import { templates } from '../src/templates';
import { roles, semesterOSPalette } from '../src/theme';
import catalog from '../src/generated/catalog.json';
const meta: Meta = { id: 'test-note', title: 'A note', module: 1, order: 1, date: '2026-12-17', difficulty: 'easy', importance: 'medium', tags: ['Test'], published: true };
describe('Academic library', () => {
  it('has a distinct URL and data file for every topic', () => {
    const subjects = (catalog.semesters as unknown as Semester[]).flatMap(s => s.subjects);
    const modules = subjects.flatMap(s => s.modules);
    const notes = modules.flatMap(m => m.topics);
    expect(new Set(notes.map(t => t.url)).size).toBe(notes.length);
    for (const t of notes) {
      const deck = JSON.parse(fs.readFileSync('public/' + t.file, 'utf8'));
      expect(deck.slides.length).toBe(t.slides);
    }
    expect(fs.existsSync('public/' + catalog.searchFile)).toBe(true);
  });
  it('round-trips every slide template', () => {
    const slides = Object.values(templates);
    expect(parseTopic(serialize(meta, slides)).slides).toEqual(slides);
  });
  it('keeps separators inside fenced code', () => {
    expect(splitSlides('~~~html\n<!-- slide -->\n~~~\n<!-- slide -->\n# Next')).toHaveLength(2);
  });
  it('validates metadata, empty slides, images and quizzes', () => {
    expect(() => parseTopic(serialize({ ...meta, order: 0 }, ['body']))).toThrow(/order/);
    for (const invalid of ['~~~quiz\nA\nB\nC\n~~~', '![](assets/p.png)', '![x](../image.png)', '~~~js\ncode', 'text\n<!-- slide -->\n'])
      expect(() => parseTopic(serialize(meta, [invalid]))).toThrow();
  });
  it('rejects previous papers without provenance', () => {
    expect(() => parseTopic(serialize({ ...meta, exams: { 1: { kind: 'previous' } } }, ['Question']))).toThrow(/exam metadata/);
  });
  it('distinguishes coverage, uploaded completion and overall completion', () => {
    expect([percent(10, 20), percent(5, 10), percent(5, 20), percent(0, 0)]).toEqual([50, 50, 25, 0]);
  });
  it('indexes review material without inferring marks', () => {
    expect(classify('## Exam question')).not.toContain('short');
    expect(classify('## Question', { kind: 'model', marks: 9 })).toContain('long');
    expect(classify('## Quick revision')).toContain('summary');
  });
});

function lightness(token: string) {
  const [name, shade] = token.split('-');
  const hex = (semesterOSPalette[name as keyof typeof semesterOSPalette] as Record<string, string>)[shade];
  const [r, g, b] = hex.slice(1).match(/../g)!.slice(-3).map(x => parseInt(x, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return r * .2126 + g * .7152 + b * .0722;
}
it('passes semantic contrast thresholds in light and dark', () => {
  const pairs = [['ink', 'paper'], ['muted', 'page'], ['muted', 'panel'], ['onPrimary', 'primary'], ['link', 'page'], ['onError', 'error'], ['onImportant', 'important']] as const;
  for (const [a, b] of pairs)
    for (const i of [0, 1]) {
      const x = lightness(roles[a][i]), y = lightness(roles[b][i]);
      expect((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toBeGreaterThanOrEqual(4.5);
    }
});
