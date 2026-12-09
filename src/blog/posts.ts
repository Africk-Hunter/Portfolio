// The blog's posts. Each post is a plain `BlogPost` object (see src/blog-kit/COMPONENTS.md for every block).
// Import from the kit's leaf modules only (types, compose): vite.config.js imports this file to build the sitemap
// and validate the posts, so it must not pull in React components.
//
// While this list is empty, /blog shows an empty front page (noindex) with no footer link and no sitemap entry.
// The dev server shows every block in the site's style at /blog-kit (built from src/blog-kit/example/posts.ts).

import type { BlogPost } from '../blog-kit/src/types';

export const POSTS: BlogPost[] = [];
