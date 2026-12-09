import React from 'react';
import BlogHome from '../blog/BlogHome';
import { POSTS } from '../blog/posts';
import { SEO } from '../components/seo';
import { pageSchema } from '../components/schema';

const PATH = '/blog/';
const DESC = 'Notes from Hunter Africk, a web developer and musician in Reno, NV: building websites, and making records.';

export default function BlogPage() {
  return <BlogHome posts={POSTS} />;
}

export const Head = () => (
  <SEO title="Blog" description={DESC} pathname={PATH} noindex={!POSTS.length}
    schema={pageSchema({ path: PATH, name: 'Blog', description: DESC })} />
);
