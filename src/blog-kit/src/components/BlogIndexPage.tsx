import { useState } from 'react';
import type { BlogPost } from '../types';
import { labelsFor } from '../options';
import { formatPublished, readingTime, sortPosts } from '../posts';
import { postHref, useBlog } from '../config';

const ACCENTS = ['leaf', 'sky', 'link', 'indigo'] as const;

/** A tiny tree whose branch count varies per post, so every card looks different. Used when a slug has no `cardArt`. */
const CardTree: React.FC<{ seed: number }> = ({ seed }) => {
  const kids = 2 + (seed % 3);
  const xs = Array.from({ length: kids }, (_, i) => 20 + ((i + 0.5) * 160) / kids);
  return (
    <svg className="blogCardTree" viewBox="0 0 200 110" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M100 30v14M${xs[0]} 44H${xs[kids - 1]}${xs.map((x) => `M${x} 44v12`).join('')}`} />
      <rect className="blogCardTreeRoot" x="72" y="8" width="56" height="24" rx="6" />
      {xs.map((x, i) => (
        <rect key={x} className="blogCardTreeLeaf" style={{ animationDelay: `${i * 90}ms` }} x={x - 17} y="56" width="34" height="22" rx="5" />
      ))}
      {seed % 2 === 0 && <path d={`M${xs[0]} 78v8`} />}
      {seed % 2 === 0 && <rect className="blogCardTreeLeaf" x={xs[0] - 12} y="86" width="24" height="18" rx="4" />}
    </svg>
  );
};

/** Props for a custom card drawing: draw it in the same 200x110 box (`className="blogCardTree"`). */
export const cardArtProps = { className: 'blogCardTree', viewBox: '0 0 200 110', 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const HeroTree: React.FC = () => (
  <svg className="blogHeroTree" viewBox="0 0 260 200" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path className="heroBranch b1" d="M130 52v18M52 70h156M52 70v22M130 70v22M208 70v22" />
    <path className="heroBranch b2" d="M52 118v14M52 132H26v12M52 132h26v12M208 118v14M208 132h-26v12M208 132h26v12" />
    <rect className="heroNode n0" x="94" y="16" width="72" height="36" rx="8" />
    <rect className="heroNode n1" x="22" y="92" width="60" height="26" rx="7" />
    <rect className="heroNode n2" x="100" y="92" width="60" height="26" rx="7" />
    <rect className="heroNode n3" x="178" y="92" width="60" height="26" rx="7" />
    <rect className="heroNode n4" x="8" y="144" width="36" height="22" rx="6" />
    <rect className="heroNode n5" x="60" y="144" width="36" height="22" rx="6" />
    <rect className="heroNode n6" x="164" y="144" width="36" height="22" rx="6" />
    <rect className="heroNode n7" x="216" y="144" width="36" height="22" rx="6" />
  </svg>
);

const PLANT_MS = 320;

const Card: React.FC<{ post: BlogPost; index: number; accent?: number; featured?: boolean; top?: boolean; compact?: boolean }> = ({ post, index, accent, featured, top, compact }) => {
  const config = useBlog();
  const { Link, basePath, navigate, cardArt, locale } = config;
  const L = labelsFor({}, config.labels);
  const href = postHref(basePath, post.slug);
  /** Plain left-click: grow a node from the pointer until it fills the card, then open the post. */
  const plant = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
    const card = e.currentTarget;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || card.classList.contains('blogIndexCard--planted')) return;
    e.preventDefault();
    const r = card.getBoundingClientRect();
    // Keyboard activation has no pointer position, so grow from the middle.
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    const px = x - r.left;
    const py = y - r.top;
    const radius = Math.max(Math.hypot(px, py), Math.hypot(r.width - px, py), Math.hypot(px, r.height - py), Math.hypot(r.width - px, r.height - py));
    card.style.setProperty('--px', `${px}px`);
    card.style.setProperty('--py', `${py}px`);
    card.style.setProperty('--pr', `${radius * 2}px`);
    card.classList.add('blogIndexCard--planted');
    window.setTimeout(() => navigate(href), PLANT_MS);
  };
  const Icon = cardArt[post.slug];
  return (
    <Link
      href={href}
      onClick={plant}
      className={`blogIndexCard neobrutal blogAccent--${ACCENTS[(accent ?? index) % ACCENTS.length]}${featured ? ' blogIndexCard--featured' : ''}${top ? ' blogIndexCard--top' : ''}${compact ? ' blogIndexCard--compact' : ''}`}
    >
      <div className="blogCardArt">
        {Icon ? <Icon /> : <CardTree seed={index + 1} />}
        <span className="blogSprout" aria-hidden="true" />
        {top && <span className="blogNewBadge">{L.latest}</span>}
      </div>
      <div className="blogCardBody">
        <span className="blogKicker">{post.category}</span>
        <h2 className="blogIndexTitle">{post.heading}</h2>
        <div className="blogIndexCollapse">
          <p className="blogIndexText">{post.description}</p>
        </div>
        <span className="blogCardFoot">
          <span className="blogMeta">{formatPublished(post.published, locale)} · {readingTime(post)} {L.minRead}</span>
          <span className="blogReadMore">{L.read} <span aria-hidden="true">›</span></span>
        </span>
      </div>
    </Link>
  );
};

/** The blog index: hero, category filters, the newest post featured, then one branch per category. */
export const BlogIndexPage: React.FC = () => {
  const config = useBlog();
  const { posts, Shell, index } = config;
  const L = labelsFor({}, config.labels);
  const sorted = sortPosts(posts);
  const categories = [L.all, ...Array.from(new Set(sorted.map((p) => p.category)))];
  const [filter, setFilter] = useState(L.all);
  // The newest post leads on its own; everything else hangs off its category branch.
  const first = filter === L.all ? sorted[0] : undefined;
  const branches = categories
    .slice(1)
    .map((name, ci) => ({ name, ci, posts: sorted.filter((p) => p.category === name && p !== first) }))
    .filter((b) => b.posts.length > 0 && (filter === L.all || b.name === filter));

  return (
    <Shell>
      <div className="blogPage blogPage--index">
        <header className="blogHero blogHero--index">
          <div className="blogHeroText">
            <span className="blogKicker">{index.kicker}</span>
            <h1 className="blogHeroTitle">{index.title}</h1>
            <p className="blogHeroSub">{index.sub}</p>
            <span className="blogHeroCount">{sorted.length} {sorted.length === 1 ? L.post : L.posts}</span>
          </div>
          <HeroTree />
        </header>

        {categories.length > 2 && (
          <div className="blogFilters" role="group" aria-label={L.filterBy}>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`blogFilter neobrutal-button${filter === c ? ' active' : ''}`}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {first && (
          <div className="blogIndex blogIndex--grid">
            <Card post={first} index={0} accent={categories.indexOf(first.category) - 1} featured top />
          </div>
        )}

        {branches.map((b) => (
          <section key={b.name} className={`blogBranch blogAccent--${ACCENTS[b.ci % ACCENTS.length]}`} aria-label={b.name}>
            <h2 className="blogBranchHead neobrutal">
              {b.name} <span className="blogBranchCount">{b.posts.length}</span>
            </h2>
            <div className="blogIndex blogIndex--grid">
              {b.posts.map((post, i) => <Card key={post.slug} post={post} index={i + 1} accent={b.ci} compact />)}
            </div>
          </section>
        ))}
      </div>
    </Shell>
  );
};

export default BlogIndexPage;
