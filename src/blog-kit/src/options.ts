// Options every blog block accepts, on top of its own data. This is the one place that says what a
// post author (or an agent) can change about any block without touching a component or a stylesheet.
// Every option is optional, and leaving all of them out gives the original look.
//
//   { type: 'callout', ..., accent: 'sky', compact: true, labels: { edge: 'Pick' } }
//
// Adding an option: put it here and apply it in components/BlogBlockList.tsx (BlogBlockView).

import type { CSSProperties } from 'react';

/** The accent colors (CSS: --blog-leaf, --blog-sky, --blog-link, --blog-indigo, --blog-vault). Sections cycle through them. */
export type NodeColor = 'leaf' | 'sky' | 'link' | 'indigo' | 'vault';
export const NODE_COLORS: readonly NodeColor[] = ['leaf', 'sky', 'link', 'indigo', 'vault'];

/** Where a block sits in the wide layout: full width, or content right of / left of a heading rail. */
export type Placement = 'flow' | 'full' | 'right' | 'left';
export const PLACEMENTS: readonly Placement[] = ['full', 'right', 'left'];

/** The rival's side of a block: fill, text on fill, pale tint. Same shape as post.rival. */
export interface RivalColors { fill: string; ink: string; tint: string }
/** Our side. Defaults to the leaf green with dark ink. */
export interface OursColors { fill: string; ink: string }

/** Every fixed word the blocks print. Override any of them per block through `labels`. */
export const DEFAULT_LABELS = {
  /** Spread and scorecard winner pill. */
  edge: 'Edge',
  /** Scorecard tally for a draw. */
  even: 'Even',
  /** Rulings tally and pill for a draw. */
  either: 'Either',
  /** Scorecard first column head. */
  question: 'Question',
  /** Table corner cell. */
  feature: 'Feature',
  /** Scenario number: "Case 1". */
  caseWord: 'Case',
  /** Spread counter: "1 of 3". */
  of: 'of',
  /** Crossover lists. */
  comesAcross: 'Comes across',
  staysBehind: 'Stays behind',
  /** Manifest fates. */
  arrives: 'Arrives',
  changes: 'Changes',
  /** Forks signpost lead-in. */
  ifWord: 'If',
  /** Kinds block: the strength, weakness and app rows. */
  goodAt: 'Good at',
  weakAt: 'Weak at',
  apps: 'Apps',
  /** Page chrome. */
  blog: 'Blog',
  sections: 'Sections',
  onThisPage: 'On this page',
  published: 'Published',
  updated: 'Updated',
  minRead: 'min read',
  read: 'Read',
  latest: 'Latest',
  moreFromBlog: 'More from the blog',
  all: 'All',
  filterBy: 'Filter posts by category',
  post: 'post',
  posts: 'posts',
  /** Steps block. */
  stepsDone: 'Steps done',
  stepsProgress: '{done} of {total} done',
  allDone: 'All done.',
  step: 'step',
  /** Compose chat part. */
  you: 'You',
  assistant: 'Assistant',
  copy: 'Copy',
  copied: 'Copied',
  chatMore: 'Show the rest of the chat ({n} more)',
} as const;
export type Labels = { [K in keyof typeof DEFAULT_LABELS]: string };

export interface BlockBase {
  /** Sticker and number color; default cycles leaf, sky, link, indigo, vault. */
  accent?: NodeColor;
  /** Wide layout only: overrides the automatic zigzag. */
  placement?: Placement;
  /** Tighter padding and smaller set-piece type, for a block that should sit quietly. */
  compact?: boolean;
  /** Hide the number and sticker; the heading stays in the page outline and the contents list. */
  hideHeading?: boolean;
  /** Colors for just this block, overriding the post's `rival` and the default green. */
  colors?: { rival?: RivalColors; ours?: OursColors };
  /** Replace any fixed word the block prints. */
  labels?: Partial<Labels>;
  /** Width in page columns (1 to 12 of 12; beside a heading rail the area is 9). Default: the placement's full width. */
  span?: number;
  /** Where a narrower block sits in its area. */
  align?: 'start' | 'center' | 'end';
  /** Zoom factor for everything under the heading: 0.7 small, 1 normal, 1.3 large. The layout reflows; nothing is cropped. */
  scale?: number;
  /** One closing line under the block. */
  footnote?: string;
  /** A button under the block that goes to another blog post. `to` is the slug after the blog base path. */
  link?: { to: string; label: string };
  /** Extra class on the section, for one-off styling in your own stylesheet. */
  className?: string;
}

export const labelsFor = (block: { labels?: Partial<Labels> }, site?: Partial<Labels>): Labels => ({ ...DEFAULT_LABELS, ...site, ...block.labels });

/** Fills `{name}` slots in a label: fill('{done} of {total} done', { done: 1, total: 3 }). */
export const fill = (label: string, values: Record<string, string | number>): string =>
  label.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

const AREA: Record<Placement, { start: number; cols: number }> = {
  flow: { start: 1, cols: 12 },
  full: { start: 1, cols: 12 },
  right: { start: 4, cols: 9 },
  left: { start: 1, cols: 9 },
};

/** CSS variables for one block: its color overrides and its size. Undefined when nothing is overridden. */
export function blockStyle(block: BlockBase, placement: Placement): CSSProperties | undefined {
  const vars: Record<string, string> = {};
  const { rival, ours } = block.colors ?? {};
  if (rival) Object.assign(vars, { '--rival-fill': rival.fill, '--rival-ink': rival.ink, '--rival-tint': rival.tint });
  if (ours) Object.assign(vars, { '--ours-fill': ours.fill, '--ours-ink': ours.ink });
  if (block.span) {
    const { start, cols } = AREA[placement];
    const span = Math.max(1, Math.min(cols, Math.round(block.span)));
    const free = cols - span;
    const offset = block.align === 'end' ? free : block.align === 'center' ? Math.floor(free / 2) : 0;
    vars['--blk-col'] = `${start + offset} / span ${span}`;
    vars['--blk-w'] = `${(span / cols) * 100}%`;
    vars['--blk-ml'] = !block.align || block.align === 'start' ? '0' : 'auto';
    vars['--blk-mr'] = block.align === 'end' ? '0' : 'auto';
  }
  if (block.scale && block.scale !== 1) vars['--blk-scale'] = String(Math.max(0.5, Math.min(2, block.scale)));
  return Object.keys(vars).length ? (vars as CSSProperties) : undefined;
}
