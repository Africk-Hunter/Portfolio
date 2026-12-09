// Blog posts as plain data. A post is one `BlogPost` object; `BlogPostPage` lays it out.
// Blocks hold strings only (no JSX), so posts can live in a .ts file, a JSON file or a CMS.
//
// "left" / "right" in comparison blocks: left is the other product (the "rival", drawn in
// `post.rival` colors), right is you (drawn in the "ours" green). Single-product posts can
// ignore the comparison blocks entirely.

import type { BlockBase } from './options';
import type { Part } from './compose';

export type { BlockBase, Labels, NodeColor, Placement, RivalColors, OursColors } from './options';

/** A drawing key. Built-in keys are listed in `BUILTIN_ART`; add your own through `BlogConfig.art`. */
export type ArtKey = string;

export type Side = 'left' | 'right' | 'even';

export interface CompareCard { title: string; lead: string; points: string[] }

/** One side of a spread: a big headline and either a note or a short list. */
export interface SpreadPage { name: string; headline: string; note?: string; points?: string[] }

/** A two-page spread: one question, the two answers facing each other, and who has the edge. */
export interface Spread { question?: string; left: SpreadPage; right: SpreadPage; edge: Side; caption?: string }

/** One cell of a triptych row: an optional drawing and a caption. */
export interface TriCell { art?: ArtKey; caption: string }
export interface TriRow { label: string; cells: [TriCell, TriCell, TriCell] }

/** One row of a plate: a drawing and a caption for each side. */
export interface PlateRow { label: string; left: { art: ArtKey; caption: string }; right: { art: ArtKey; caption: string } }

/** One numbered how-to frame. `art` is a drawing key (built-in panel keys: file, menu, tree). */
export interface Panel { title: string; body: string; art?: ArtKey }

export interface ScorecardRow { question: string; left: string; right: string; edge: Side }
export interface ManifestItem { name: string; fate: 'kept' | 'changed' | 'left'; note?: string }
export interface Ruling { q: string; a: string; favors: Side }
export interface ForkRow { situation: string; pick: { name: string; ours?: boolean; art: ArtKey }; why: string }
export interface Step { title: string; body: string }

/** `leans`: which side the statement points to. Left = the other product, right = you. */
export interface QuizOption { text: string; leans: 'left' | 'right' }

/** One tab of a kinds block: a large drawing, what it is, what it is good and bad at, and examples. */
export interface KindTab {
  name: string;
  color: 'leaf' | 'sky' | 'link' | 'indigo' | 'vault';
  tagline: string;
  /** A drawing key from `BlogConfig.art` (or a built-in plate drawing). */
  art: ArtKey;
  caption: string;
  body: string[];
  good: string;
  weak: string;
  /** Example products. `href` starting with `/` stays on the site; anything else opens in a new tab. */
  apps: { name: string; href?: string }[];
  appsNote?: string;
}

export type BuiltinBlockData =
  | { type: 'text'; heading: string; paragraphs: string[] }
  | { type: 'compare'; heading: string; intro: string; cards: CompareCard[] }
  | { type: 'steps'; heading: string; intro: string; steps: Step[] }
  | { type: 'table'; heading: string; intro: string; head: string[]; rows: string[][]; /** Per row: winning `head` index, co-winner indexes, or null. */ winners?: (number | number[] | null)[]; /** The rival's column first, in its colors. */ rivalFirst?: boolean }
  | { type: 'faq'; heading: string; openAll?: boolean; items: { q: string; a: string; lean?: { name: string; ours?: boolean } }[] }
  | { type: 'compose'; heading: string; intro?: string; parts: Part[] }
  | { type: 'scorecard'; heading: string; showTally?: boolean; intro?: string; names: [string, string]; rows: ScorecardRow[]; verdict?: string }
  | { type: 'manifest'; heading: string; showTally?: boolean; intro?: string; from: { name: string; art: ArtKey }; to: { name: string; art: ArtKey }; items: ManifestItem[]; verdict?: string }
  | { type: 'rulings'; heading: string; showTally?: boolean; openAll?: boolean; intro?: string; names: [string, string]; items: Ruling[]; verdict?: string }
  | { type: 'forks'; heading: string; showArt?: boolean; intro?: string; rows: ForkRow[] }
  | { type: 'crossover'; heading: string; intro?: string; from: { name: string; art: ArtKey }; to: { name: string; art: ArtKey }; kept: string[]; dropped: string[] }
  | { type: 'kinds'; heading: string; intro?: string; kinds: KindTab[] }
  | { type: 'scenarios'; heading: string; numbered?: boolean; items: { title: string; body: string; /** Built-in: present, checklist, grow. */ art?: 'present' | 'checklist' | 'grow'; winner?: { name: string; ours?: boolean } }[] }
  | { type: 'spreads'; heading: string; intro?: string; spreads: Spread[] }
  | { type: 'panels'; heading: string; intro?: string; panels: Panel[] }
  | { type: 'plate'; heading: string; intro?: string; names: [string, string]; rows: PlateRow[] }
  | { type: 'triptych'; heading: string; intro?: string; names: [string, string, string]; rows: TriRow[] }
  | { type: 'quiz'; heading: string; intro: string; options: QuizOption[]; prompt: string; leftResult: string; rightResult: string; mixedResult: string }
  | { type: 'callout'; heading: string; kicker?: string; text: string; note?: string; noteLabel?: string; ours?: boolean };

/** A block of a type you registered through `BlogConfig.blocks`. Its other fields are yours. */
export interface CustomBlockData { type: string; heading: string; intro?: string; [field: string]: unknown }

export type BlogBlockData = BuiltinBlockData;
export type BuiltinBlock = BuiltinBlockData & BlockBase;
/** A block's own data plus the options every block accepts (see options.ts). */
export type BlogBlock = (BuiltinBlockData | CustomBlockData) & BlockBase;

export interface BlogPost {
  /** Path after the blog base path, e.g. "guides/getting-started". */
  slug: string;
  category: string;
  /** <title> and the index card title. */
  title: string;
  /** Meta description and the index card text. */
  description: string;
  /** The page's h1. */
  heading: string;
  intro: string[];
  /** YYYY-MM-DD. */
  published: string;
  /** YYYY-MM-DD; shown and used in the sitemap when set. */
  updated?: string;
  blocks: BlogBlock[];
  /** 'wide' uses more of the screen: a 12-column zigzag with branches between sections. */
  layout?: 'wide';
  /** The other product's colors (fill, text on fill, pale tint) for comparison posts. */
  rival?: { fill: string; ink: string; tint: string };
  /** Slugs of other posts to link at the bottom. */
  related?: string[];
  /** Optional social image URL for meta tags. */
  image?: string;
}
