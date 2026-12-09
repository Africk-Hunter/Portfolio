import React from 'react';
import { useParams } from 'react-router-dom';
import { BlogPostPage } from '../blog-kit/src';
import { EXAMPLE_POSTS as POSTS } from '../blog-kit/example/posts';
import BlogHome from '../blog/BlogHome';
import BlogSite from '../blog/BlogSite';
import { SEO } from '../components/seo';

// Dev server only (see main.jsx): the kit's sample posts, which use every block, in this site's style.
// /blog-kit is the blog home filled with those posts; /blog-kit/<slug> is a post (skinned by styles/portfolio/blog.scss).
export default function BlogKitShowcase() {
  const slug = (useParams()['*'] || '').replace(/\/+$/, '');
  if (!slug) return <BlogHome posts={POSTS} basePath="/blog-kit" />;
  return <BlogSite posts={POSTS} basePath="/blog-kit"><BlogPostPage key={slug} slug={slug} /></BlogSite>;
}

export const Head = () => <SEO title="Blog components" noindex />;
