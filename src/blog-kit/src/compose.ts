// Data for the `compose` block: a section built from small parts, so a new kind of section needs no
// new component or stylesheet. Nest `row`, `stack` and `card` to lay things out; everything else is a leaf.
//
//   { type: 'compose', heading: 'Three numbers', parts: [
//       P.row([P.stat('3', 'import formats'), P.stat('0', 'plugins to install'), P.stat('1', 'tree')]),
//       P.card([P.text('Why it matters', { size: 'lg' }), P.list(['One', 'Two'], 'check')], 'sky'),
//   ] }
//
// When a pattern repeats across posts, promote it to a named block (BlogConfig.blocks) instead.

import type { ArtKey } from './types';
import type { NodeColor } from './options';

/** A node color, or one of the two sides of a comparison (post.rival / our green). */
export type Tone = NodeColor | 'note' | 'roots' | 'rival' | 'ours' | 'paper';

/** One node of a `tree` part. Under it hang `leaves` (small chips or pills) and child branches.
 *  `grow` widens this branch next to its siblings. */
export interface TreeNode {
  text: string;
  tone?: Tone;
  grow?: number;
  children?: TreeNode[];
  leaves?: { text: string; tone?: Tone; tag?: string }[];
  leafShape?: 'card' | 'pill';
  /** A small black sticker on the node's corner (NEW, MOVED). */
  tag?: string;
}

export interface PartBase {
  /** Inside a row: how many shares of the width this part takes (default 1). */
  grow?: number;
  /** Inside a row: vertical alignment of this part. */
  align?: 'start' | 'center' | 'end';
}

export type Part = PartBase & (
  | { kind: 'text'; text: string; size?: 'sm' | 'md' | 'lg' | 'xl'; weight?: 'normal' | 'bold'; /** Small caps label style. */ eyebrow?: boolean }
  | { kind: 'list'; items: string[]; marks?: 'dot' | 'check' | 'cross' | 'number' }
  | { kind: 'pills'; items: { text: string; tone?: Tone }[] }
  | { kind: 'art'; art: ArtKey; caption?: string }
  /** A large drawing from your art registry, framed. `view` is passed to it (e.g. an SVG viewBox crop) and
   *  `label` describes it for screen readers. */
  | { kind: 'figure'; art: ArtKey; caption?: string; view?: string; label?: string }
  | { kind: 'stat'; value: string; label: string; tone?: Tone }
  | { kind: 'card'; parts: Part[]; tone?: Tone; title?: string }
  | { kind: 'row'; parts: Part[]; /** Equal columns when the parts have no `grow`; stacks under 900px. */ gap?: 'sm' | 'md' | 'lg' }
  | { kind: 'stack'; parts: Part[]; gap?: 'sm' | 'md' | 'lg' }
  | { kind: 'rule' }
  /** Information drawn as a tree: a root, branches side by side, leaves under each branch. An indented outline on phones. */
  | { kind: 'tree'; root: TreeNode }
  /** A block of fixed-width text, e.g. a file's contents. `label` is a small caption above it. */
  | { kind: 'code'; text: string; label?: string }
  /** A loose pile of idea slips, each turned a little: many ideas, none chosen yet. */
  | { kind: 'pile'; items: string[]; /** A line under the pile, e.g. "+ 25 more". */ more?: string }
  /** Two ideas joined into a third: `a` and `b` on top, lines meeting at `result` below. */
  | { kind: 'connect'; a: string; b: string; result: string; labels?: [string, string, string] }
  /** A chat with an AI assistant. A `you` message with `copy` gets a Copy button. */
  | { kind: 'chat'; messages: ChatMessage[] }
  /** A call-to-action button. `href` is a site path (through your Link) or an http(s) URL (new tab).
   *  `secondary` draws the quieter white version. */
  | { kind: 'button'; label: string; href: string; secondary?: boolean }
);

export interface ChatMessage {
  from: 'you' | 'ai';
  /** Small caption above the bubble, such as the prompt's job. */
  label?: string;
  text?: string;
  list?: string[];
  copy?: boolean;
}

type Opts<T extends Part['kind']> = Partial<Omit<Extract<Part, { kind: T }>, 'kind'>> & PartBase;

/** Short constructors, so a section reads as a tree instead of a pile of braces. */
export const P = {
  text: (text: string, o: Opts<'text'> = {}): Part => ({ kind: 'text', text, ...o }),
  list: (items: string[], marks?: 'dot' | 'check' | 'cross' | 'number', o: PartBase = {}): Part => ({ kind: 'list', items, marks, ...o }),
  pills: (items: (string | { text: string; tone?: Tone })[], o: PartBase = {}): Part => ({
    kind: 'pills',
    items: items.map((i) => (typeof i === 'string' ? { text: i } : i)),
    ...o,
  }),
  art: (art: ArtKey, caption?: string, o: PartBase = {}): Part => ({ kind: 'art', art, caption, ...o }),
  figure: (art: ArtKey, caption?: string, o: Opts<'figure'> = {}): Part => ({ kind: 'figure', art, caption, ...o }),
  stat: (value: string, label: string, tone?: Tone, o: PartBase = {}): Part => ({ kind: 'stat', value, label, tone, ...o }),
  card: (parts: Part[], tone?: Tone, title?: string, o: PartBase = {}): Part => ({ kind: 'card', parts, tone, title, ...o }),
  row: (parts: Part[], gap?: 'sm' | 'md' | 'lg', o: PartBase = {}): Part => ({ kind: 'row', parts, gap, ...o }),
  stack: (parts: Part[], gap?: 'sm' | 'md' | 'lg', o: PartBase = {}): Part => ({ kind: 'stack', parts, gap, ...o }),
  rule: (): Part => ({ kind: 'rule' }),
  tree: (root: TreeNode, o: PartBase = {}): Part => ({ kind: 'tree', root, ...o }),
  code: (text: string, label?: string, o: PartBase = {}): Part => ({ kind: 'code', text, label, ...o }),
  pile: (items: string[], more?: string, o: PartBase = {}): Part => ({ kind: 'pile', items, more, ...o }),
  connect: (a: string, b: string, result: string, o: PartBase & { labels?: [string, string, string] } = {}): Part => ({ kind: 'connect', a, b, result, ...o }),
  button: (label: string, href: string, o: PartBase & { secondary?: boolean } = {}): Part => ({ kind: 'button', label, href, ...o }),
  chat: (messages: ChatMessage[], o: PartBase = {}): Part => ({ kind: 'chat', messages, ...o }),
};
