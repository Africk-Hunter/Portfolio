// The indexable inner pages: [path, label]. Linked from every footer so crawlers (and people) can reach them.
// The blog joins once it has posts (__BLOG_SLUGS__ comes from vite.config.js).
export const PAGES = [['/web-design/', 'Web design'], ['/music/', 'Music'], ...(__BLOG_SLUGS__.length ? [['/blog/', 'Blog']] : [])];
