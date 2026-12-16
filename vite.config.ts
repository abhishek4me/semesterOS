import path from 'node:path';
import { emitPages } from './scripts/pages.mjs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { generate } from './scripts/content.mjs';
const base = process.env.PAGES_BASE || '/';

function libraryPlugin(): Plugin {
  return {
    name: 'semester-library',
    configureServer(server) {
      const dir = path.resolve('content');
      server.watcher.add(dir);
      let timer: ReturnType<typeof setTimeout>;
      server.watcher.on('all', (_, file) => {
        if (!path.resolve(file).startsWith(dir + path.sep))
          return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          try {
            generate();
            server.ws.send({ type: 'full-reload' });
          }
          catch (e) {
            const error = e as Error;
            server.config.logger.error(error.message);
            server.ws.send({ type: 'error', err: { message: error.message, stack: '' } });
          }
        }, 180);
      });
    }
  };
}

function offlinePages(): Plugin {
  return {
    name: 'semester-offline-pages', apply: 'build',
    closeBundle() {
      emitPages(base);
    }
  };
}
export default defineConfig({
  base, plugins: [react(), tailwindcss(), libraryPlugin(), offlinePages()],
  build: { assetsInlineLimit: 0, target: 'es2022' },
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/content/**', '**/.font-work/**', '**/*.zip'] } },
});
