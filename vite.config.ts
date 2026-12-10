import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Injects the full list of built files into dist/sw.js so the Service
      // Worker can pre-cache the whole game during install (works fully offline
      // from the very first visit). Must run after the assets copy above.
      {
        name: 'samaana-inject-sw-precache',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const swPath = path.resolve(distDir, 'sw.js');
          if (!fs.existsSync(swPath)) {
            return;
          }
          const urls: string[] = [];
          const walk = (dir: string): void => {
            for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                walk(full);
                continue;
              }
              const rel = path.relative(distDir, full).split(path.sep).join('/');
              if (rel === 'sw.js' || rel.endsWith('.map')) {
                continue;
              }
              urls.push('/' + rel);
            }
          };
          walk(distDir);
          const sw = fs.readFileSync(swPath, 'utf8');
          const inject = `self.__PRECACHE_MANIFEST__ = ${JSON.stringify(urls)};`;
          const patched = sw.replace(
            /self\.__PRECACHE_MANIFEST__\s*=\s*self\.__PRECACHE_MANIFEST__\s*\|\|\s*\[\];/,
            inject
          );
          fs.writeFileSync(swPath, patched, 'utf8');
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
