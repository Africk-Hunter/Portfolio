import { Fragment } from 'react';
import type { BlogBlock } from '../types';
import { blockStyle, labelsFor, type Placement } from '../options';
import { renderBlockBody } from '../registry';
import { flowEnds, placeBlocks, slugify, STICKERS } from '../layout';
import { postHref, useBlog } from '../config';
import { LinkOutIcon } from '../icons';

/** The branch drawn between two sections in the wide layout. */
const Flow: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const rightward = from <= to;
  const x1 = rightward ? 0 : 100;
  const x2 = rightward ? 100 : 0;
  return (
    <div className="blogFlow" data-reveal aria-hidden="true" style={{ '--a': Math.min(from, to), '--b': Math.max(from, to) } as React.CSSProperties}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={`M ${x1} 0 C ${x1} 55, ${x2} 45, ${x2} 100`} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};

/** One numbered section: sticker heading, optional intro, the block body, footnote and link. */
export const BlogBlockView: React.FC<{ block: BlogBlock; index: number; placement: Placement }> = ({ block, index, placement }) => {
  const { blocks: custom, labels: siteLabels, Link, basePath } = useBlog();
  const color = block.accent ?? STICKERS[index % STICKERS.length];
  const labels = labelsFor(block, siteLabels);
  const intro = 'intro' in block && typeof block.intro === 'string' && block.intro ? <p className="blogP blogP--intro" data-reveal>{block.intro}</p> : null;
  const body = renderBlockBody(block, { L: labels, color }, custom);
  return (
    <section
      className={`blogBlock blogBlock--${placement}${block.compact ? ' blogBlock--compact' : ''}${block.hideHeading ? ' blogBlock--noHead' : ''}${block.span || block.scale ? ' blogBlock--sized' : ''}${block.className ? ` ${block.className}` : ''}`}
      id={slugify(block.heading)}
      style={blockStyle(block, placement)}
    >
      <header className="blogBlockHead" data-reveal>
        <span className={`blogNum blogNum--${color}`} aria-hidden="true">{index + 1}</span>
        <h2 className={`blogSticker blogSticker--${color}`}>{block.heading}</h2>
      </header>
      {intro}
      {body}
      {block.footnote && <p className="blogFootnote" data-reveal>{block.footnote}</p>}
      {block.link && (
        <Link href={postHref(basePath, block.link.to)} className="blogBlockLink neobrutal-button">
          {block.link.label}{' '}<LinkOutIcon />
        </Link>
      )}
    </section>
  );
};

/** Every block of a post, numbered. `wide` turns on the 12-column zigzag with branches between sections. */
export const BlogBlockList: React.FC<{ blocks: BlogBlock[]; wide: boolean }> = ({ blocks, wide }) => {
  const { blocks: custom } = useBlog();
  const placements = wide ? placeBlocks(blocks, custom) : blocks.map(() => 'flow' as const);
  return (
    <>
      {blocks.map((block, index) => {
        const placement = placements[index];
        const [from, to] = flowEnds(placements, index);
        return (
          <Fragment key={`${block.heading}-${index}`}>
            {wide && <Flow from={from} to={to} />}
            <BlogBlockView block={block} index={index} placement={placement} />
          </Fragment>
        );
      })}
    </>
  );
};
