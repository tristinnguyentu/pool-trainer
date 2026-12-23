// @ts-expect-error node's types are not a dependency
import { createHash } from 'node:crypto';
// @ts-expect-error node's types are not a dependency
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/** Writes sw.js, listing every built file, after the build. */
function offline(): Plugin {
  let root = '';
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    writeBundle: {
      sequential: true,
      order: 'post',
      handler({ dir }) {
        const sha256 = (data: unknown, encoding: string): string =>
          createHash('sha256').update(data).digest(encoding);
        const files = (readdirSync(dir, { recursive: true }) as string[])
          .map((path) => path.replaceAll('\\', '/'))
          // hosts skip dotfiles, and one 404 would fail the whole install
          .filter((path) => path !== 'sw.js' && !/(^|\/)\./.test(path) && statSync(`${dir}/${path}`).isFile())
          .sort()
          .map((path) => [path, `sha256-${sha256(readFileSync(`${dir}/${path}`), 'base64')}`]);
        const worker: string = readFileSync(`${root}/src/sw/sw.js`, 'utf8');
        const list = JSON.stringify(files);
        const version = sha256(worker + list, 'hex').slice(0, 12);
        writeFileSync(`${dir}/sw.js`, `const VERSION = '${version}';\nconst FILES = ${list};\n${worker}`);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), offline()],
  server: {
    port: 5174,
  },
  test: {
    environment: 'node',
  },
});
