// Search and sharing helpers. Framework-free: they return plain data or strings, so they work with
// react-helmet, Next's metadata API, a prerender script or a hand-written <head>.

import type { BlogPost } from './types';
import { sortPosts } from './posts';

const abs = (origin: string, path: string) => `${origin.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
const postPath = (basePath: string, slug: string) => `${basePath.replace(/\/+$/, '')}/${slug}`;

export interface MetaTag { name?: string; property?: string; content: string }

/** <title>, description, canonical, Open Graph and Twitter tags for one post. */
export function postMeta(post: BlogPost, opts: { origin: string; basePath?: string; siteName: string }): { title: string; canonical: string; meta: MetaTag[] } {
  const url = abs(opts.origin, postPath(opts.basePath ?? '/blog', post.slug));
  const meta: MetaTag[] = [
    { name: 'description', content: post.description },
    { property: 'og:type', content: 'article' },
    { property: 'og:title', content: post.title },
    { property: 'og:description', content: post.description },
    { property: 'og:url', content: url },
    { property: 'og:site_name', content: opts.siteName },
    { property: 'article:published_time', content: post.published },
    { name: 'twitter:card', content: post.image ? 'summary_large_image' : 'summary' },
    { name: 'twitter:title', content: post.title },
    { name: 'twitter:description', content: post.description },
  ];
  if (post.updated) meta.push({ property: 'article:modified_time', content: post.updated });
  if (post.image) meta.push({ property: 'og:image', content: post.image }, { name: 'twitter:image', content: post.image });
  return { title: post.title, canonical: url, meta };
}

/** schema.org BlogPosting (plus FAQPage when the post has faq blocks), ready for <script type="application/ld+json">. */
export function postJsonLd(post: BlogPost, opts: { origin: string; basePath?: string; siteName: string; author?: string }): object[] {
  const url = abs(opts.origin, postPath(opts.basePath ?? '/blog', post.slug));
  const out: object[] = [{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.heading,
    description: post.description,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    mainEntityOfPage: url,
    url,
    ...(post.image ? { image: post.image } : {}),
    publisher: { '@type': 'Organization', name: opts.siteName },
    author: { '@type': opts.author ? 'Person' : 'Organization', name: opts.author ?? opts.siteName },
  }];
  const faqs = post.blocks.flatMap((b) => (b.type === 'faq' && Array.isArray((b as { items?: unknown }).items) ? (b as { items: { q: string; a: string }[] }).items : []));
  if (faqs.length) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return out;
}

/** Every blog path, for a prerender list: the index plus one per post. */
export const blogPaths = (posts: BlogPost[], basePath = '/blog'): string[] => [basePath, ...posts.map((p) => postPath(basePath, p.slug))];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** <url> entries for the blog (paste into an existing sitemap), or a whole sitemap with `wrap: true`. */
export function sitemapXml(posts: BlogPost[], opts: { origin: string; basePath?: string; wrap?: boolean }): string {
  const base = opts.basePath ?? '/blog';
  const sorted = sortPosts(posts);
  const newest = sorted[0]?.updated ?? sorted[0]?.published;
  const urls = [
    `  <url><loc>${esc(abs(opts.origin, base))}</loc>${newest ? `<lastmod>${newest}</lastmod>` : ''}</url>`,
    ...sorted.map((p) => `  <url><loc>${esc(abs(opts.origin, postPath(base, p.slug)))}</loc><lastmod>${p.updated ?? p.published}</lastmod></url>`),
  ].join('\n');
  return opts.wrap ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` : urls;
}

/** An RSS 2.0 feed of the posts, newest first. */
export function rssXml(posts: BlogPost[], opts: { origin: string; basePath?: string; title: string; description: string }): string {
  const base = opts.basePath ?? '/blog';
  const items = sortPosts(posts).map((p) => {
    const url = esc(abs(opts.origin, postPath(base, p.slug)));
    const [y, m, d] = p.published.split('-').map(Number);
    return `    <item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(Date.UTC(y, m - 1, d)).toUTCString()}</pubDate><description>${esc(p.description)}</description><category>${esc(p.category)}</category></item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n    <title>${esc(opts.title)}</title><link>${esc(abs(opts.origin, base))}</link><description>${esc(opts.description)}</description>\n${items}\n</channel></rss>\n`;
}
