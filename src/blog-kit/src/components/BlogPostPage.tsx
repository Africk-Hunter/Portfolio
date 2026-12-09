import { useEffect, useRef, useState } from 'react';
import { BlogBlockList } from './BlogBlockList';
import { useRevealOnScroll } from '../useRevealOnScroll';
import type { BlogBlock, BlogPost } from '../types';
import { slugify, STICKERS } from '../layout';
import { labelsFor } from '../options';
import { formatPublished, postBySlug } from '../posts';
import { postHref, useBlog, type BlogCta } from '../config';

// Closing call to action: root-to-branch curves, centered at 1/6, 1/2 and 5/6 of the width.
const CTA_CURVES = ['M 300,0 C 300,34 100,26 100,60', 'M 300,0 L 300,60', 'M 300,0 C 300,34 500,26 500,60'];
const CTA_KINDS = ['idea', 'note', 'link'] as const;

/** Sticky left rail of section headings, shown on screens wide enough to have a margin; the current section is marked. */
const BlogRail: React.FC<{ blocks: BlogBlock[]; wide: boolean; label: string }> = ({ blocks, wide, label }) => {
  const [active, setActive] = useState('');
  useEffect(() => {
    const els = blocks.map((b) => document.getElementById(slugify(b.heading))).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const update = () => {
      // The last section whose top has passed a line a third of the way down the viewport.
      const line = window.innerHeight * 0.33;
      let cur = '';
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setActive(cur);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [blocks]);

  return (
    <aside className={`blogRail${wide ? ' blogRail--wide' : ''}`}>
      <nav className="blogRailNav" aria-label={label}>
        <span className="blogRailLabel">{label}</span>
        {blocks.map((b, i) => {
          const id = slugify(b.heading);
          return (
            <a
              key={b.heading}
              href={`#${id}`}
              className={`blogRailLink blogRailLink--${STICKERS[i % STICKERS.length]}${active === id ? ' is-active' : ''}`}
              aria-current={active === id ? 'location' : undefined}
              onClick={(e) => {
                const el = document.getElementById(id);
                if (!el) return;
                e.preventDefault();
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                history.replaceState(null, '', `#${id}`);
              }}
            >
              <span className={`blogRailNum blogNum--${STICKERS[i % STICKERS.length]}`} aria-hidden="true">{i + 1}</span>
              {b.heading}
            </a>
          );
        })}
      </nav>
    </aside>
  );
};

/** The closing call to action: a root node whose branches are buttons. */
export const BlogCtaTree: React.FC<{ cta: BlogCta }> = ({ cta }) => {
  const { Link } = useBlog();
  const branches = cta.branches.slice(0, 3);
  return (
    <section className="blogCta neobrutal" aria-labelledby="blogCtaTitle" data-reveal>
      <h2 id="blogCtaTitle" className="blogCtaTitle">{cta.title}</h2>
      <div className="blogCtaTree">
        <span className="blogCtaRoot">{cta.root}</span>
        <svg className="blogCtaLines" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          {CTA_CURVES.map((d, i) => <path key={i} className={`blogCtaLine blogCtaLine--${i + 1}`} pathLength={1} d={d} />)}
          {/* Drawn over the lines: the sap that flows down a branch while it is hovered. */}
          {CTA_CURVES.map((d, i) => <path key={`sap${i}`} className={`blogCtaSap blogCtaSap--${i + 1}`} pathLength={1} d={d} />)}
        </svg>
        <ul className="blogCtaBranches">
          {branches.map((b, i) => (
            <li key={b.href}>
              <Link href={b.href} className={`blogCtaBranch neobrutal-button blogNode--${CTA_KINDS[i]}${b.main ?? i === 0 ? ' blogCtaBranch--main' : ''}`}>
                <span className="blogNodeKind">{b.kind}</span>{b.label}<span className="blogCtaArrow" aria-hidden="true">›</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {cta.fine && <p className="blogCtaFine">{cta.fine}</p>}
    </section>
  );
};

/**
 * One post. Give it a `slug` (from your router) or a `post` object. Remount it per post (key={slug}) so the
 * scroll-reveal state does not carry over between posts.
 */
export const BlogPostPage: React.FC<{ slug?: string; post?: BlogPost; notFound?: React.ReactNode }> = ({ slug, post: given, notFound = null }) => {
  const config = useBlog();
  const { posts, Link, basePath, Shell, cta, locale } = config;
  const L = labelsFor({}, config.labels);
  const post = given ?? (slug !== undefined ? postBySlug(posts, slug.replace(/\/+$/, '')) : undefined);
  const pageRef = useRef<HTMLElement>(null);
  useRevealOnScroll(pageRef);
  if (!post) return <>{notFound}</>;

  const related = posts.filter((p) => p.slug !== post.slug && (post.related ?? []).includes(p.slug));
  const wide = post.layout === 'wide';
  const lead = (
    <div className="blogLead">
      {post.intro.map((p) => <p key={p} className="blogP blogP--lead">{p}</p>)}
    </div>
  );

  return (
    <Shell>
      <article
        ref={pageRef}
        className={`blogPage${wide ? ' blogPage--wide' : ''}`}
        style={post.rival && ({ '--rival-fill': post.rival.fill, '--rival-ink': post.rival.ink, '--rival-tint': post.rival.tint } as React.CSSProperties)}
      >
        <header className="blogHero">
          <div className="blogHeroMain">
            <div className="blogHeroTop">
              <Link href={basePath} className="blogCrumb">{L.blog}</Link>
              <p className="blogKicker blogKicker--pill">{post.category}</p>
            </div>
            <h1 className="blogHeroTitle">{post.heading}</h1>
            <p className="blogMeta">
              {L.published} {formatPublished(post.published, locale)}
              {post.updated && <> · {L.updated} {formatPublished(post.updated, locale)}</>}
            </p>
          </div>
          <div className="blogHeroSide">
            {wide && lead}
            <nav className="blogToc" aria-label={L.onThisPage}>
              <span className="blogTocLabel">{L.onThisPage}</span>
              {post.blocks.map((b, i) => (
                <a key={b.heading} href={`#${slugify(b.heading)}`} className={`blogTocLink blogTocLink--${STICKERS[i % STICKERS.length]}`}>{b.heading}</a>
              ))}
            </nav>
          </div>
        </header>

        <div className="blogBodyWrap">
          <BlogRail blocks={post.blocks} wide={wide} label={L.sections} />
          <div className="blogBody">
            {!wide && lead}
            <BlogBlockList blocks={post.blocks} wide={wide} />
          </div>
        </div>

        {cta && <BlogCtaTree cta={cta} />}

        {related.length > 0 && (
          <nav className="blogRelated" aria-label={L.moreFromBlog}>
            <h2 className="blogH2">{L.moreFromBlog}</h2>
            <ul>
              {related.map((p) => <li key={p.slug}><Link href={postHref(basePath, p.slug)}>{p.heading}</Link></li>)}
            </ul>
          </nav>
        )}
      </article>
    </Shell>
  );
};

export default BlogPostPage;
