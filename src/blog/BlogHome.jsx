import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SubPage, { Drift, EMAIL } from '../components/portfolio/SubPage';
import { formatPublished, readingTime, sortPosts } from '../blog-kit/src/posts';
import '../styles/portfolio/blog-home.scss';

const ALL = 'All';
const pad = (n) => String(n).padStart(2, '0');

// A loose stack of pages with the newest note on top (blank ruled lines while there are no posts).
const Pad = ({ latest, count }) => (
  <div className="bh-art" aria-hidden="true">
    <i className="bh-leaf bh-leaf-3" />
    <i className="bh-leaf bh-leaf-2" />
    <div className="bh-leaf bh-leaf-1">
      <p className="bh-leaf-tag">{latest ? 'Latest note' : 'First note'}</p>
      {latest && <p className="bh-leaf-title">{latest.heading}</p>}
      <span className="bh-rules" />
    </div>
    <p className="mu-burst"><b>no. {pad(count)}</b> {count ? 'in print' : 'at the press'}</p>
  </div>
);

const Note = ({ post, href, no, lead }) => (
  <li className={lead ? 'bh-note bh-note-lead' : 'bh-note'}>
    <Link to={href}>
      <span className="bh-no">No. {pad(no)}</span>
      <span className="tz-kicker">{post.category}</span>
      <h3>{post.heading}</h3>
      <p>{post.description}</p>
      <span className="bh-meta"><time dateTime={post.published}>{formatPublished(post.published)}</time> &middot; {readingTime(post)} min read</span>
      <i className="tz-next-go" aria-hidden="true">&rarr;</i>
    </Link>
  </li>
);

// The blog's front page, laid out like the other inner pages. `basePath` is a prop so the dev-only /blog-kit showcase
// can show it filled with the kit's sample posts.
export default function BlogHome({ posts, basePath = '/blog' }) {
  const [filter, setFilter] = useState(ALL);
  const sorted = sortPosts(posts);
  const categories = Array.from(new Set(sorted.map((p) => p.category)));
  const shown = filter === ALL ? sorted : sorted.filter((p) => p.category === filter);

  return (
    <SubPage path="/blog/" tone="bh" kicker="Blog" folio={sorted.length ? `${sorted.length} ${sorted.length === 1 ? 'note' : 'notes'}` : 'Issue 00'}
      title="Notes from the workbench" stand="Write-ups on building websites and making records, from Reno, NV."
      art={<Pad latest={sorted[0]} count={sorted.length} />}>

      {sorted.length ? (
        <section className="bh-shelf" aria-labelledby="bh-contents">
          <div className="bh-shelf-head">
            <h2 id="bh-contents">Contents</h2>
            {categories.length > 1 && (
              <div className="bh-filters" role="group" aria-label="Filter by category">
                {[ALL, ...categories].map((c) => (
                  <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
                ))}
              </div>
            )}
          </div>
          <ol className="bh-list">
            {shown.map((p, i) => (
              // numbered in order of publication, so a note keeps its number under any filter
              <Note key={p.slug} post={p} href={`${basePath}/${p.slug}/`} no={sorted.length - sorted.indexOf(p)} lead={i === 0} />
            ))}
          </ol>
        </section>
      ) : (
        <section className="tz-tank bh-empty">
          <Drift />
          <p className="tz-kicker">Contents</p>
          <h2>Nothing printed yet</h2>
          <p className="tz-novel-dek">The first note hasn&rsquo;t been published.</p>
          <div className="tz-row">
            <a className="tz-jelly" href={`mailto:${EMAIL}?subject=Blog`}>Suggest a topic</a>
          </div>
        </section>
      )}
    </SubPage>
  );
}
