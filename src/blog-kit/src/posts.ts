// Helpers over a list of posts. The posts themselves are yours (see example/posts.ts).

import type { BlogPost } from './types';

export const postBySlug = (posts: BlogPost[], slug: string): BlogPost | undefined => posts.find((p) => p.slug === slug);

/** Newest first. */
export const sortPosts = (posts: BlogPost[]): BlogPost[] => [...posts].sort((a, b) => b.published.localeCompare(a.published));

/** A long date ("November 26, 2026" in en-US) from YYYY-MM-DD, without timezone drift (the date is read as UTC). */
export function formatPublished(iso: string, locale = 'en-US'): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

const readingCache = new WeakMap<BlogPost, number>();

/** Minutes to read, from the words in the intro and blocks (230 words a minute, at least 2). */
export function readingTime(post: BlogPost): number {
  let n = readingCache.get(post);
  if (n === undefined) {
    const words = JSON.stringify([post.intro, post.blocks]).split(/\s+/).length;
    n = Math.max(2, Math.round(words / 230));
    readingCache.set(post, n);
  }
  return n;
}

/** Duplicate section headings break anchors and React keys. Returns one message per problem; empty when clean. */
export function validatePosts(posts: BlogPost[]): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  for (const post of posts) {
    if (slugs.has(post.slug)) problems.push(`Duplicate slug "${post.slug}"`);
    slugs.add(post.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.published)) problems.push(`${post.slug}: published must be YYYY-MM-DD`);
    const headings = new Set<string>();
    for (const b of post.blocks) {
      if (headings.has(b.heading)) problems.push(`${post.slug}: duplicate block heading "${b.heading}"`);
      headings.add(b.heading);
    }
    for (const r of post.related ?? []) if (!posts.some((p) => p.slug === r)) problems.push(`${post.slug}: related slug "${r}" does not exist`);
  }
  return problems;
}
