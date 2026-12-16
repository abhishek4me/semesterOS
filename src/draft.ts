import { day, slugify, type Subject, type Meta, type Exam } from './model';
import { parseTopic, serialize, imagePath } from './markdown';

export type Draft = {
  meta: Meta;
  slides: string[];
  assets: Record<string, Blob>;
  filename?: string;
};

export function fresh(s: Subject, n: number): Draft {
  const order = Math.max(0, ...s.modules.find(m => m.number === n)?.topics.map(t => t.order) || []) + 1;
  return { meta: { id: 'note-' + crypto.randomUUID(), title: '', subject: s.slug, module: n, order, date: day(), added: day(), updated: day(), difficulty: 'easy', importance: 'medium', tags: [], published: false }, slides: ['# '], assets: {} };
}

export function reorder(d: Draft, indices: number[]): Draft {
  const exams: Record<string, Exam> = {};
  indices.forEach((old, i) => {
    if (d.meta.exams?.[old + 1])
      exams[i + 1] = d.meta.exams[old + 1];
  });
  return { ...d, slides: indices.map(i => d.slides[i]), meta: { ...d.meta, exams } };
}

export function database<T>(key: string, value?: T): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SemesterOS-editor', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('drafts', value === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('drafts');
      const req = value === undefined ? store.get(key) : store.put(value, key);
      tx.oncomplete = () => { db.close(); resolve(value ?? req.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export function output(d: Draft) {
  const markdown = serialize({ ...d.meta, updated: day() }, d.slides);
  const { assets } = parseTopic(markdown);
  const filename = d.filename || String(d.meta.order).padStart(2, '0') + '-' + (slugify(d.meta.title) || d.meta.id) + '.md';
  if (!/^[\w.-]+\.md$/.test(filename))
    throw Error('Use a Markdown filename without spaces or special characters.');
  return { markdown, filename, assets };
}
export async function bundle(d: Draft) {
  const { markdown, filename, assets } = output(d);
  const files: Record<string, Uint8Array> = { [filename]: new TextEncoder().encode(markdown) };
  for (const name of assets) {
    if (!imagePath.test(name) || !d.assets[name])
      throw Error('Attach ' + name + ' first.');
    files[name] = new Uint8Array(await d.assets[name].arrayBuffer());
  }
  return files;
}
type Picker = () => Promise<FileSystemDirectoryHandle>;
export const picker = (globalThis as unknown as Window & {
  showDirectoryPicker?: Picker;
}).showDirectoryPicker;
export async function saveFolder(path: string, d: Draft) {
  const root = await picker!.call(window);
  await root.getFileHandle('package.json');
  let dir = root;
  for (const part of path.split('/'))
    dir = await dir.getDirectoryHandle(part);
  const files = await bundle(d);
  const targets: {
    folder: FileSystemDirectoryHandle;
    file: string;
    bytes: Uint8Array;
  }[] = [];
  for (const [name, bytes] of Object.entries(files).reverse()) {
    const folder = name.includes('/') ? await dir.getDirectoryHandle('assets', { create: true }) : dir;
    const file = name.split('/').at(-1)!;
    try {
      await folder.getFileHandle(file);
      if (!confirm('Replace existing ' + name + '?'))
        throw Error('Save cancelled.');
    }
    catch (error) {
      if (!(error instanceof DOMException && error.name === 'NotFoundError'))
        throw error;
    }
    targets.push({ folder, file, bytes });
  }
  for (const { folder, file, bytes } of targets) {
    const handle = await folder.getFileHandle(file, { create: true });
    const stream = await handle.createWritable();
    await stream.write(new Uint8Array(bytes));
    await stream.close();
  }
}
