# blog-kit

A data-driven blog for any React 18+ site, taken from the Intraconnected blog and generalized. Posts are plain objects. The kit draws the index page, the post pages, 19 block types and a compose system for one-off sections. It also ships SEO helpers (meta tags, JSON-LD, sitemap, RSS) and one stylesheet themed through CSS variables.

It does not use a router, a CMS or a CSS framework. You pass in a `Link` component and your posts, and it works with React Router, Next.js, TanStack Router or plain `<a>` tags.

- `src/`: the library. The entry point is `src/index.ts`.
- `styles/blog.css`: the one stylesheet (light and dark).
- `example/posts.ts`: two sample posts that use every block. Start from these.
- `COMPONENTS.md`: the parts bin. Every block, its data shape, a snippet to paste and its options.
- `HANDOFF.md`: a prompt to give an AI working in another project so it can add a blog there.

## Install

Copy the `blog-kit` folder into the project (for example `src/blog-kit/`), or point a path alias at this folder. It has no dependencies besides `react`.

```ts
import { BlogProvider, BlogIndexPage, BlogPostPage } from './blog-kit/src';
import './blog-kit/styles/blog.css';
```

Load the fonts yourself, or set `--blog-font` to the site's font:

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
```

TypeScript needs `"jsx": "react-jsx"` and `strict` is supported. The kit's own check is `npm run typecheck` here (after `npm install`).

## Wire it up (React Router example)

```tsx
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { BlogProvider, BlogIndexPage, BlogPostPage, type BlogLinkProps } from './blog-kit/src';
import { POSTS } from './blog/posts';

const Link = ({ href, ...rest }: BlogLinkProps) =>
  href.startsWith('/') ? <RouterLink to={href} {...rest} /> : <a href={href} {...rest} />;

function BlogRoutes({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <BlogProvider config={{
      posts: POSTS,
      basePath: '/blog',
      Link,
      navigate: (href) => navigate(href),
      Shell: ({ children }) => <><SiteHeader />{children}<SiteFooter /></>,
      index: { kicker: 'The Acme blog', title: 'Notes from the team.', sub: 'Guides and comparisons.' },
      cta: { title: 'Try Acme free.', root: 'Your project', branches: [
        { label: 'Start free', kind: 'Start', href: '/signup' },
        { label: 'Read the docs', kind: 'Docs', href: '/docs' },
      ], fine: 'No card required.' },
    }}>{children}</BlogProvider>
  );
}

const PostRoute = () => {
  const slug = useParams()['*'] ?? '';
  return <BlogPostPage key={slug} slug={slug} notFound={<Navigate to="/blog" replace />} />;
};

// <Route path="/blog" element={<BlogRoutes><BlogIndexPage /></BlogRoutes>} />
// <Route path="/blog/*" element={<BlogRoutes><PostRoute /></BlogRoutes>} />
```

Use `key={slug}` on `BlogPostPage` so the scroll reveal resets between posts. In Next.js (app router), wrap the client pages in `'use client'` and use `next/link` as `Link`. `postMeta()` and `postJsonLd()` feed `generateMetadata` and a JSON-LD `<script>`.

## Config (`BlogProvider`)

Every field is optional.

| Field | Default | What it does |
| --- | --- | --- |
| `posts` | `[]` | Your `BlogPost[]` |
| `basePath` | `'/blog'` | Where the blog lives |
| `Link` | plain `<a>` | Your router's link. Gets `href`, `className`, `onClick`, `style`, `children` |
| `navigate` | `location.assign` | Used after the index card's open animation |
| `Shell` | passthrough | Wraps each page (site header and footer) |
| `index` | generic copy | Index hero: `{ kicker, title, sub }` |
| `cta` | none | Closing call to action under each post (a tree of up to 3 buttons) |
| `labels` | English | Every fixed word (see `DEFAULT_LABELS` in `src/options.ts`), for wording or translation |
| `locale` | `'en-US'` | Date format |
| `art` | built-ins | Your own drawings by key, merged over the built-in ones |
| `cardArt` | generated tree | A drawing per post slug for the index cards (use `cardArtProps` for the same 200x110 box) |
| `blocks` | none | Your own block types: `{ myType: { render: (block, { L, color }) => ..., layout: 'full' \| 'rail' } }` |

## Theming

Every color and font in `blog.css` reads a variable that falls back to the original Intraconnected value. To rebrand, set the variables on `.blogPage` (or `:root`):

```css
.blogPage {
  --blog-leaf: #ff5a1f;   /* "ours" and primary green */
  --blog-sky: #0a84ff;
  --blog-link: #ffd60a;   /* yellow accent and default rival side */
  --blog-bg: #fff8f0;
  --blog-font: 'Inter', sans-serif;
}
```

The full list is at the top of `styles/blog.css`. Dark mode is turned on with `data-blog-theme="dark"` on `<html>` or any ancestor. `.blogPage` has `min-height: calc(100vh - 72px)`, which assumes a 72px header; override it if the header is a different height.

## SEO and prerendering

```ts
import { postMeta, postJsonLd, sitemapXml, rssXml, blogPaths, validatePosts } from './blog-kit/src';

postMeta(post, { origin: 'https://acme.com', siteName: 'Acme' });   // { title, canonical, meta: [{ name|property, content }] }
postJsonLd(post, { origin, siteName });                            // BlogPosting (+ FAQPage when the post has an faq block)
sitemapXml(POSTS, { origin, wrap: true });                         // whole sitemap, or <url> lines without wrap
rssXml(POSTS, { origin, title: 'Acme blog', description: '...' });
blogPaths(POSTS);                                                  // ['/blog', '/blog/<slug>', ...] for a prerender list
validatePosts(POSTS);                                              // [] or messages: duplicate slugs and headings, bad dates, missing related
```

Everything renders the same on the server and the client (no `window` in render), so `renderToString` and static prerendering work. Content is in the HTML. The scroll pop-in runs only after hydration, and `@media (scripting: none)` keeps content visible without JavaScript.

Run `validatePosts` in a test or at build time, because duplicate block headings break anchors.

## What was left out of the Intraconnected version

These pieces were specific to that app and were removed: the outline-vs-tree demo, the file converters, the import walkthrough replicas (`ImportMini`), app card replicas (`AppCards`, `MiniCard`), importable templates, the brainstorm builder, product-specific drawings (Xmind, launch trees), and the dev-only post composer. Panels use drawings (`art`) in place of live UI. The quiz's `leans: 'outline' | 'tree'` is now `'left' | 'right'` (results `leftResult` and `rightResult`). The compose part `kindArt` is now `figure`, and `button` takes an `href` only.

## Verified

`tsc --strict` passes on `src/` and `example/`. A server-render smoke test passed: the index and both sample posts render, custom blocks work, unknown blocks warn, the CTA and related links appear, the not-found slot works, there are no React errors, and the sitemap, RSS and JSON-LD come out as expected. The index and the wide comparison post were checked by eye in headless Chrome at 1440px. Phone widths and dark mode were not checked by eye.
