import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Head as HeadTags } from 'vite-react-ssg';
import { BlogPostPage, postBySlug, postJsonLd, postMeta } from '../blog-kit/src';
import BlogSite from '../blog/BlogSite';
import { POSTS } from '../blog/posts';
import { SEO } from '../components/seo';
import { site } from '../data/site';

const slugOf = (params) => (params['*'] || '').replace(/\/+$/, '');

export default function BlogPostRoute() {
  const slug = slugOf(useParams());
  return (
    <BlogSite posts={POSTS}>
      <BlogPostPage key={slug} slug={slug} notFound={<Navigate to="/blog/" replace />} />
    </BlogSite>
  );
}

// The site's pages end in a slash (dirStyle "nested"), so the canonical and og:url do too.
export const Head = () => {
  const post = postBySlug(POSTS, slugOf(useParams()));
  if (!post) return <SEO title="Not found" noindex />;
  const opts = { origin: site.siteUrl, basePath: '/blog', siteName: site.title, author: 'Hunter Africk' };
  const url = `${site.siteUrl}/blog/${post.slug}/`;
  const { title, meta } = postMeta(post, opts);
  const tags = meta.map((m) => (m.property === 'og:url' ? { ...m, content: url } : m));
  if (!post.image) {
    const image = `${site.siteUrl}/og-image.png`;
    tags.push({ property: 'og:image', content: image }, { name: 'twitter:image', content: image });
  }
  const ld = postJsonLd(post, opts).map((o) => (o['@type'] === 'BlogPosting' ? { ...o, url, mainEntityOfPage: url } : o));
  return (
    <HeadTags>
      <title>{title}</title>
      <link rel="canonical" href={url} />
      {tags.map((m) => <meta key={m.name || m.property} {...(m.name ? { name: m.name } : { property: m.property })} content={m.content} />)}
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
    </HeadTags>
  );
};
