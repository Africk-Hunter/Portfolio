import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import { POSTS } from './src/blog/posts.ts';
import { sortPosts, validatePosts } from './src/blog-kit/src/posts.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const saved = JSON.parse(fs.readFileSync(path.join(root, 'src/data/background.json'), 'utf8'));
const SITE = 'https://hunterafrick.com';

// A broken post (duplicate slug or section heading, bad date, missing related post) stops the dev server and the build.
const blogProblems = validatePosts(POSTS);
if (blogProblems.length) throw new Error(`src/blog/posts.ts:\n  ${blogProblems.join('\n  ')}`);
const BLOG = sortPosts(POSTS);

// Public pages, in sitemap order. 404 is left out (noindex). The blog is listed once it has posts.
const SITEMAP_PATHS = ['/', '/web-design/', '/music/', ...(BLOG.length ? ['/blog/', ...BLOG.map((p) => `/blog/${p.slug}/`)] : [])];
const LASTMOD = Object.fromEntries(BLOG.map((p) => [`/blog/${p.slug}/`, p.updated || p.published]));
if (BLOG.length) LASTMOD['/blog/'] = BLOG[0].updated || BLOG[0].published;

// Paint the saved page colour in the static HTML so it does not flash the stylesheet's colour first.
const pageBackground = () => ({
  name: 'saved-page-background',
  transformIndexHtml: (html) => (saved.bg
    ? html.replace('<html lang="en">', `<html lang="en" style="background:${saved.bg};--t-page-bg:${saved.bg}">`)
    : html),
});

// The esbuild option below is set up for .js files with JSX, which leaves TypeScript untouched. The blog kit
// (src/blog-kit, src/blog/posts.ts) is TypeScript, so it is compiled here.
const typescript = () => ({
  name: 'blog-kit-typescript',
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0];
    if (!/\.tsx?$/.test(file) || file.includes('node_modules')) return null;
    return transformWithEsbuild(code, file, { loader: file.endsWith('x') ? 'tsx' : 'ts', jsx: 'automatic' });
  },
});

export default defineConfig({
  publicDir: 'static',
  // Post slugs only (not the posts), for the routes and the footer link. Restart the dev server after adding a post.
  define: { __BLOG_SLUGS__: JSON.stringify(BLOG.map((p) => p.slug)) },
  plugins: [
    pageBackground(),
    // Components are written as .js files with JSX in them.
    react({ include: /\.(js|jsx)$/ }),
    typescript(),
  ],
  esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  resolve: {
    // The two unported design workshop pages (dev only) still import from 'gatsby'; this keeps them untouched.
    alias: { gatsby: path.join(root, 'src/dev/gatsby-shim.js') },
  },
  // The audio converter's engine (src/blog/audio) gets a stable chunk name so its preloads can be dropped below.
  build: { rollupOptions: { output: { manualChunks: (id) => (id.includes('/node_modules/mediabunny/') ? 'mediabunny' : undefined) } } },
  css: { preprocessorOptions: { scss: { silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'mixed-decls'] } } },
  ssgOptions: {
    entry: 'src/main.jsx',
    dirStyle: 'nested',
    // Head tags are inserted first; put the charset declaration back at the very top so it is inside the first 1024 bytes.
    onPageRendered(_route, html) {
      const charset = '<meta charset="utf-8">';
      let out = html.includes(charset) ? html.replace(charset, '').replace('<head>', `<head>${charset}`) : html;
      // Inline each page's stylesheet: a separate CSS file blocks the first paint for a whole round trip.
      out = out.replace(/<link rel="stylesheet" href="(\/assets\/[^"]+\.css)"[^>]*>/g, (tag, href) => {
        const file = path.join(root, 'dist', href);
        return fs.existsSync(file) ? `<style>${fs.readFileSync(file, 'utf8')}</style>` : tag;
      });
      // The audio converter loads its engine on idle and each WebAssembly encoder only when the browser lacks one
      // (AAC is for Firefox alone). Preloading them would download ~600 KB of gzip with the page for nothing.
      out = out.replace(/<link rel="modulepreload"[^>]*href="\/assets\/mediabunny[^"]*"[^>]*>/g, '');
      return out;
    },
    // "*" routes are never prerendered by vite-react-ssg, so 404 is an explicit route (see src/main.jsx).
    onFinished(dir) {
      // static-loader-data and its manifest must stay: the client fetches the manifest on in-app navigation (e.g. footer
      // links). If missing, Netlify answers with the 404 HTML page and JSON parsing fails.
      // Netlify serves /404.html for unknown URLs.
      const nested = path.join(dir, '404', 'index.html');
      if (fs.existsSync(nested)) {
        fs.renameSync(nested, path.join(dir, '404.html'));
        fs.rmSync(path.join(dir, '404'), { recursive: true, force: true });
      }
      // Same file names the Gatsby build produced, so robots.txt and Search Console keep working.
      const urls = SITEMAP_PATHS.map((p) => `  <url><loc>${SITE}${p}</loc>${LASTMOD[p] ? `<lastmod>${LASTMOD[p]}</lastmod>` : ''}</url>`).join('\n');
      const urlset = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      fs.writeFileSync(path.join(dir, 'sitemap-0.xml'), urlset);
      fs.writeFileSync(path.join(dir, 'sitemap.xml'), urlset);
      fs.writeFileSync(path.join(dir, 'sitemap-index.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/sitemap-0.xml</loc></sitemap>\n</sitemapindex>\n`);
    },
  },
});
