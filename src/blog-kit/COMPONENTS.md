# blog-kit component library

The parts bin. Every block is plain data in `post.blocks`. This file gives each block's shape, a snippet to paste, and its limits. `example/posts.ts` uses every block, so copy from there when in doubt. Setup is in `README.md`.

## How a post is built

```ts
import type { BlogPost } from './blog-kit/src';

export const POSTS: BlogPost[] = [{
  slug: 'guides/getting-started',       // path after basePath
  category: 'Guides',                   // index filter and branch
  title: 'Getting started with Acme | Acme',          // <title> and index card
  description: 'One or two sentences for search results and the index card.',
  heading: 'Getting started with Acme',               // the h1
  published: '2026-11-26',              // YYYY-MM-DD; optional `updated`
  layout: 'wide',                       // optional: the 12-column zigzag magazine layout
  rival: { fill: '#e64d0b', ink: '#fff', tint: '#fde6dc' },  // comparison posts only: the other product's colors
  intro: ['First paragraph.', 'Second paragraph.'],
  blocks: [ /* below */ ],
  related: ['guides/another-post'],
  image: 'https://acme.com/og/getting-started.png',  // optional, for social tags
}];
```

`BlogPostPage` numbers each block, gives it a sticker heading and adds it to the "On this page" list and the side rail. **Every block `heading` must be unique within a post**, because it becomes the anchor id and the React key. `validatePosts()` catches duplicates.

Layouts: without `layout`, the page is one readable column. With `layout: 'wide'`, full-width blocks span the page, the rest zigzag left and right of their heading, and a drawn branch joins each section to the next. Under 900px both layouts collapse to one column.

**Left and right.** Comparison blocks always put the other product on the left (in `post.rival` colors) and you on the right (in green, `--ours-fill`). This applies to `names`, `left`/`right`, `rivalFirst`, `edge`, `favors` and `leans`. A post that compares nothing can skip those blocks.

## Options every block accepts

These are optional. Leaving them out gives the default look.

```ts
{ type: 'callout', heading: '...', text: '...',
  accent: 'sky',              // sticker and number color: leaf | sky | link | indigo | vault (default cycles)
  placement: 'full',          // wide layout: full | right | left (default: automatic zigzag)
  compact: true,              // tighter padding, smaller set-piece type
  hideHeading: true,          // heading hidden on screen but kept in the outline and contents
  colors: { rival: { fill, ink, tint }, ours: { fill, ink } },   // this block only
  labels: { edge: 'Pick' },   // replace any fixed word (DEFAULT_LABELS in src/options.ts)
  footnote: 'One closing line under the block.',
  link: { to: 'guides/other-post', label: 'Read the guide' },    // button to another post
  span: 6, align: 'center',   // width in columns (1-12; 9 beside a rail), and where it sits
  scale: 0.8,                 // zoom the body 0.5-2; the layout reflows
  className: 'myOneOff',      // hook for a one-off rule in your own CSS
}
```

Per-type switches: `faq.openAll`, `rulings.openAll`, `scenarios.numbered: false`, `scorecard|manifest|rulings.showTally: false` (the verdict stays as plain text), `forks.showArt: false`.

## Adding a section: take the first option that fits

1. **An existing block fits.** Paste its snippet. To reorder or remove a section, edit the array. Numbering, the contents list and the zigzag update on their own.
2. **A block almost fits.** Use the options above (`labels`, `colors`, `span`, `scale`, `compact`, the switches).
3. **A one-off arrangement.** Use `compose` (below). It is data only: no new component and no CSS.
4. **The same arrangement keeps coming back.** Register a custom block for that site:
   ```tsx
   <BlogProvider config={{ blocks: {
     pricingStrip: { layout: 'full', render: (b, { L, color }) => <PricingStrip plans={b.plans as Plan[]} /> },
   } }}>
   ```
   Then `{ type: 'pricingStrip', heading: 'Plans', plans: [...] }` works in any post. Build it from the kit's classes (`neobrutal`, `blogEdge`, `blogScenarioWinner`, `blogPlateArtBox`) and the `Art`, `Mark` and `Tally` exports so it matches the rest.
5. **A block every site should have.** Add it to the kit: a variant in `BuiltinBlockData` (`src/types.ts`), a renderer in `RENDERERS` and a row in `LAYOUT` (`src/registry.tsx`; TypeScript refuses to compile until both exist), styles in `styles/blog.css` (with dark and reduced-motion rules), a sample in `example/posts.ts`, and a section in this file.

## Drawings (`art`)

Several blocks take an `art` key. The built-in drawings are line art in a 220x150 box, thick strokes in flat accent colors:

| key | drawing |
| --- | --- |
| `tree` | a root over three boxes over two more |
| `web` | six circles linked in every direction |
| `radial` | a center topic with branches in every direction (a mind map) |
| `conceptMap` | concepts in boxes, labeled links, one dashed cross-link |
| `page` | a white page with lines (a document or file) |
| `cards` | four colored cards |
| `project` | one item holding a checklist, a note and a link as cards |
| `drag` | a card lifted from one branch and dropped on another |
| `reminder` | a card with a clock and a repeat arrow |
| `priority` | a stack where high-priority rows carry a flag and the rest are dimmed |
| `lock` | a page of text behind a padlock |

Panels also accept `file` (a ".md" file), `menu` and `tree` (160x110 panel drawings).

**Your own drawings:** pass components through `config.art`. Each gets `{ view?, label? }`:

```tsx
const Logo: ArtComponent = () => (
  <svg viewBox="0 0 220 150" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">...</svg>
);
<BlogProvider config={{ art: { acmeLogo: Logo } }}>
// then: { art: 'acmeLogo', caption: '...' }
```

Match the style: 5-10 primitives, no shading, no text, `stroke="currentColor"`, white for neutral shapes, `style={{ fill: 'var(--rival-fill)' }}` for the rival's main shape so it follows `post.rival`, and `className="plateFill--leaf|sky|link|indigo"` for accent fills. A key that resolves to nothing draws nothing.

---

## Comparison blocks

### `plate`: two products drawn row by row
Use it for what a thing looks like or what one unit holds. `rail` layout.
```ts
{ type: 'plate', heading: 'A grid or a tree', intro: 'optional',
  names: ['Spreadsheet', 'Planner'],
  rows: [
    { label: 'The view', left: { art: 'page', caption: '...' }, right: { art: 'tree', caption: '...' } },
  ] }
```

### `triptych`: the plate for three
Three columns (yellow, blue, green; the third is yours). Under 900px the columns stack and each cell shows its column name. Full width.
```ts
{ type: 'triptych', heading: '...', names: ['List', 'Map', 'Tree'],
  rows: [{ label: 'The shape', cells: [{ art: 'page', caption: '...' }, { art: 'radial', caption: '...' }, { art: 'tree', caption: '...' }] }] }
```

### `spreads`: facing answers with an "Edge" marker
One honest question where either side can win. Full width. Several spreads with `question`s make a Q&A booklet with "1 of N".
```ts
{ type: 'spreads', heading: 'Where your plan lives', spreads: [{
  question: 'optional',
  left:  { name: 'Spreadsheet', headline: 'A file you own', note: 'A sentence.' },
  right: { name: 'Planner', headline: 'Synced to your account', points: ['or a list', 'not both'] },
  edge: 'left',            // left | right | even
  caption: 'optional',
}] }
```

### `table`: side by side
Full width. A cell that is exactly `Yes` or `No` becomes a pill with a mark. `winners` is one entry per row: a `head` index, an array of co-winners, or `null`. Product columns start at 1. The first cell of each row is the row header and its React key, so keep row labels unique. Every row has as many cells as `head`.
```ts
{ type: 'table', heading: 'Side by side', intro: 'The same questions asked of both.',
  rivalFirst: true, head: ['', 'Spreadsheet', 'Planner'],   // '' renders the "Feature" corner
  winners: [1, 2, [1, 2]],
  rows: [['Formulas', 'Yes', 'No'], ['Nested steps', 'Indent by hand', 'Built in'], ['Offline', 'Yes', 'Yes']] }
```

### `callout`: the verdict
`rail`. Write `text` so that `kicker + ' ' + text` reads as a sentence. Put the honest concession in `note`. `*word*` in the note is set in italics.
```ts
{ type: 'callout', heading: 'The short answer', kicker: 'Planner', ours: true,
  text: 'is better when the plan is a tree of steps.',
  noteLabel: 'Why?', note: 'Why, in one or two sentences. If the plan is mostly numbers, a *spreadsheet* is better.' }
```

### `scenarios`: which one for which job
`rail`. Three items match the head colors. `art` is optional: `present`, `checklist` or `grow`, small looping drawings that stop under reduced motion. Mix the winners.
```ts
{ type: 'scenarios', heading: 'Which one for which job', items: [
  { art: 'present', winner: { name: 'Spreadsheet' }, title: 'A budget with totals', body: '...' },
  { art: 'checklist', winner: { name: 'Planner', ours: true }, title: 'A launch with many tasks', body: '...' },
] }
```

### `scorecard`: one question per row, with a tally
Full width. The tally is counted from the rows, so it can't disagree with them. Use 4-7 rows and give the other side honest wins. Each `question` is a React key.
```ts
{ type: 'scorecard', heading: 'Round by round', names: ['Spreadsheet', 'Planner'],
  rows: [{ question: 'Math', left: 'Formulas everywhere', right: 'None', edge: 'left' }],
  verdict: 'optional one-line summary' }
```

### `crossover`: what survives a move
Full width. Use it after an import how-to, when the story is how much comes across.
```ts
{ type: 'crossover', heading: 'What comes across',
  from: { name: 'Spreadsheet', art: 'page' }, to: { name: 'Planner', art: 'tree' },
  kept: ['Row text', 'Links'], dropped: ['Formulas'] }
```

### `manifest`: a packing list for a move
Full width. Each item's `fate` is `kept`, `changed` or `left`, and the tally is counted by fate.
```ts
{ type: 'manifest', heading: 'The packing list', from: { name, art }, to: { name, art },
  items: [{ name: 'Indents', fate: 'changed', note: 'become branches' }], verdict: 'optional' }
```

### `rulings`: collapsible answers, each favoring a side
Full width, with a tally.
```ts
{ type: 'rulings', heading: 'Quick rulings', names: ['Spreadsheet', 'Planner'],
  items: [{ q: 'Tracking a budget?', a: 'Use the spreadsheet.', favors: 'left' }] }
```

### `forks`: "If X, pick Y" signposts
`rail`.
```ts
{ type: 'forks', heading: 'If this, pick that',
  rows: [{ situation: 'the plan is mostly steps', pick: { name: 'Planner', ours: true, art: 'tree' }, why: '...' }] }
```

### `quiz`: which one fits you?
`rail`. `leans: 'left'` points to the other product and `'right'` points to you. Use 6 options split 3 and 3, and give the other side its real strengths.
```ts
{ type: 'quiz', heading: 'Which one fits you?', intro: 'Tick whatever sounds like you.',
  prompt: 'Pick at least one to see a suggestion.',
  options: [{ text: 'My plans are mostly numbers.', leans: 'left' }, { text: 'My steps have steps.', leans: 'right' }],
  leftResult: '...', rightResult: '...', mixedResult: '...' }
```

## General blocks

| type | shape | notes |
| --- | --- | --- |
| `text` | `{ heading, paragraphs: string[] }` | prose on a colored panel. Use it sparingly; `compose` is richer |
| `steps` | `{ heading, intro, steps: [{ title, body }] }` | a checklist readers can tick, with a progress bar. Labels: `stepsProgress`, `allDone` |
| `panels` | `{ heading, intro?, panels: [{ title, body, art? }] }` | numbered how-to frames, one action each. 3 panels match the colors. Full width |
| `faq` | `{ heading, openAll?, items: [{ q, a, lean?: { name, ours? } }] }` | collapsible. `lean` adds a pill naming who the answer favors. Feeds `FAQPage` JSON-LD |
| `compare` | `{ heading, intro, cards: [{ title, lead, points[] }] }` | two cards; the first is "ours". Full width |
| `kinds` | `{ heading, intro?, kinds: KindTab[] }` | divider tabs, one open at a time: a large drawing (`art`), body, Good at / Weak at and example pills. Every panel is in the HTML, so it prerenders. Full width |

`KindTab`: `{ name, color, tagline, art, caption, body: string[], good, weak, apps: [{ name, href? }], appsNote? }`. An `href` starting with `/` stays on the site; any other opens in a new tab.

## `compose`: sections built from parts

Data only. Nest `row`, `stack` and `card`. Everything else is a leaf. In a `row`, `grow` sets a part's share of the width, and rows stack under 900px.

```ts
import { P } from './blog-kit/src';
{ type: 'compose', heading: 'Three numbers', parts: [
  P.row([P.stat('3', 'import formats', 'leaf'), P.stat('0', 'plugins', 'link'), P.stat('1', 'tree', 'rival')]),
  P.row([
    P.card([P.text('What you get', { size: 'lg' }), P.list(['One', 'Two'], 'check')], 'paper', undefined, { grow: 2 }),
    P.card([P.pills(['Plans', { text: 'Ship', tone: 'leaf' }]), P.art('tree', 'One parent per idea.')]),
  ]),
] }
```

| part | call | what it draws |
| --- | --- | --- |
| text | `P.text(s, { size: sm\|md\|lg\|xl, weight, eyebrow })` | a paragraph. `[label](https://...)` opens in a new tab, `[label](/path)` uses your Link, `==marked==` gets a highlighter, `*italic*` |
| list | `P.list(items, 'dot'\|'check'\|'cross'\|'number')` | marked list |
| pills | `P.pills(['a', { text, tone }])` | chips |
| art | `P.art(key, caption?)` | a drawing in a framed box |
| figure | `P.figure(key, caption?, { view?, label? })` | a large drawing from your `art` registry; `view` is passed through (e.g. a viewBox crop) |
| stat | `P.stat(value, label, tone?)` | big number |
| card | `P.card(parts, tone?, title?)` | bordered box |
| row / stack | `P.row(parts, gap?)`, `P.stack(parts, gap?)` | layout |
| rule | `P.rule()` | divider |
| tree | `P.tree({ text, tone, children: [{ text, leaves: [{ text, tone, tag? }], leafShape: 'pill' }] })` | info drawn as a tree with curved connectors, as an indented outline under 700px. `tag` adds a small sticker (NEW) |
| code | `P.code(text, label?)` | fixed-width file contents |
| pile | `P.pile(items, more?)` | a loose pile of slips |
| connect | `P.connect(a, b, result, { labels? })` | two ideas joined into a third |
| chat | `P.chat([{ from: 'you'\|'ai', label?, text?, list?, copy? }])` | an assistant chat. `copy` adds a Copy button; long chats fold on phones |
| button | `P.button(label, href, { secondary? })` | a call-to-action button |

Tones: `leaf sky link indigo vault note roots rival ours paper`.

## Writing rules that keep a post looking right

- Use 4 to 7 blocks and vary the shape. Don't put two full-width blocks of the same kind back to back. A good comparison order is: visual opener (`plate` or `spreads`), then `table` or `scorecard`, `callout`, `scenarios`, `panels` (how to switch), `quiz`, `faq`.
- In comparisons, admit what the other side does better in at least one place: a callout note, an `edge`, a scenario winner, or the quiz.
- Check facts about another product against its own site. Avoid exact prices in evergreen posts.
- Only use the accent palette (`leaf sky link indigo vault`). The other product's color comes in through `post.rival`.
- The fixed words come from `labels`, never from strings typed into components.
