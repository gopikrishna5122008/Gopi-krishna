import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          id: '/',
          name: 'Gopi krishna — Freelance CapCut Video Editor',
          short_name: 'Gopi Edits',
          description:
            'Portfolio of Gopi krishna Anandan, a freelance CapCut video editor specializing in Reels, Shorts, and promotional edits.',
          theme_color: '#070709',
          background_color: '#070709',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          navigateFallback: null,
          importScripts: ['/sw-notifications.js'],
          globPatterns: ['**/*.{js,css,ico,png,svg,jpg,jpeg,woff,woff2}'],
          globIgnores: ['**/sw.js', '**/sw-notifications.js', '**/updates.json', '**/workbox-*.js', '**/dev-dist/**'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: ({request, url}) =>
                request.mode === 'navigate' &&
                !/\/[^/?]+\.[^/]+$/.test(url.pathname) &&
                !url.pathname.startsWith('/assets/'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pages-cache',
                networkTimeoutSeconds: 3,
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          navigateFallbackAllowlist: [/^$/],
        },
      }),
      {
        name: 'generate-app-updates-manifest',
        configureServer(server) {
          server.middlewares.use('/updates.json', (_req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store, max-age=0');
            res.end(buildUpdatesJson());
          });
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'updates.json',
            source: buildUpdatesJson(),
          });
        },
      },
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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

function buildUpdatesJson(): string {
  const rootDir = import.meta.dirname;
  let update = {
    id: '2026-12-12-v1',
    title: 'Portfolio Updated — Gopi Edits',
    message: 'New sample edits and fresh CapCut showreel updates are live.',
    url: '/#portfolio',
  };

  try {
    const rawUpdate = fs.readFileSync(path.resolve(rootDir, 'src/data/updates.json'), 'utf8');
    update = {...update, ...JSON.parse(rawUpdate)};
  } catch {
    // Fall back to default update object
  }

  const portfolio: Array<{id: string; title: string}> = [];
  try {
    const rawPortfolio = fs.readFileSync(path.resolve(rootDir, 'src/data/portfolio.ts'), 'utf8');
    const itemRegex = /id:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'/g;
    let match: RegExpExecArray | null;
    while ((match = itemRegex.exec(rawPortfolio)) !== null) {
      portfolio.push({id: match[1], title: match[2]});
    }
  } catch {
    // Fall back to empty list if file cannot be read
  }

  return JSON.stringify({update, portfolio}, null, 2);
}
