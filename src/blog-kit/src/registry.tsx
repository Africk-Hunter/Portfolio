// The one table that says how each built-in block type is drawn and where it sits.
//
// ADD A BLOCK TYPE FOR ONE SITE: don't edit this file. Pass it through <BlogProvider config={{ blocks: {
//   myType: { render: (block, { L, color }) => <MyThing {...block} />, layout: 'full' } } }}>.
// ADD A BUILT-IN TYPE TO THE KIT: add a variant to BuiltinBlockData (types.ts), then a renderer in RENDERERS
// and a row in LAYOUT. TypeScript refuses to compile until both exist. Then styles in styles/blog.css and a
// sample in example/posts.ts. If a section is a one-off arrangement of text, lists, art and cards, use
// `compose` (compose.ts) instead.

import FitQuiz from './blocks/FitQuiz';
import StepChecklist from './blocks/StepChecklist';
import PanelArt, { PANEL_ART_KEYS } from './art/PanelArt';
import ScenarioArt from './art/ScenarioArt';
import Scorecard from './blocks/Scorecard';
import Crossover, { Art } from './blocks/Crossover';
import Compose from './blocks/Compose';
import KindTabs from './blocks/KindTabs';
import TableCell from './blocks/TableCell';
import { Forks, Manifest, Rulings } from './blocks/Combos';
import type { BlogBlock, BuiltinBlock, BuiltinBlockData } from './types';
import type { BlockBase } from './options';
import type { BlockCtx, CustomBlockDef } from './config';

type Kind = BuiltinBlockData['type'];
type Of<K extends Kind> = Extract<BuiltinBlockData, { type: K }> & BlockBase;

/** What a renderer gets besides its block: the merged label set and the section's sticker color. */
export type Ctx = BlockCtx;

const THREE = ['leaf', 'sky', 'link'] as const;

type Renderers = { [K in Kind]: (block: Of<K>, ctx: Ctx) => React.ReactNode };


/** `*word*` in a callout note is set in italics. */
const emphasis = (text: string) => text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

export const RENDERERS: Renderers = {
  text: (b, { color }) => (
    <div className={`blogPanel blogPanel--${color} neobrutal`} data-reveal>
      {b.paragraphs.map((p) => <p key={p} className="blogP">{p}</p>)}
    </div>
  ),
  compare: (b) => (
    <div className="blogCompare">
      {b.cards.map((card, i) => (
        <article key={card.title} className={`blogCard blogCard--${i === 0 ? 'ours' : 'theirs'} neobrutal`} data-reveal>
          <div className="blogCardHead">
            <h3 className="blogCardTitle">{card.title}</h3>
          </div>
          <div className="blogCardBody">
            <p className="blogCardLead">{card.lead}</p>
            <ul className="blogCardList">
              {card.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </div>
        </article>
      ))}
    </div>
  ),
  table: (b, { L }) => (
    <div className="blogTableWrap neobrutal" data-reveal>
      <table className={`blogTable${b.rivalFirst ? ' blogTable--rivalFirst' : ''}`}>
        <thead>
          <tr>{b.head.map((h, i) => <th key={i} scope="col">{h || <span className="blogTableCorner">{L.feature}</span>}</th>)}</tr>
        </thead>
        <tbody>
          {b.rows.map((row, rowIndex) => {
            const winner = b.winners?.[rowIndex];
            const winnerColumns = Array.isArray(winner) ? winner : winner == null ? [] : [winner];
            return (
              <tr key={row[0]}>
                {row.map((cell, i) => (i === 0
                  ? <th key={i} scope="row">{cell}</th>
                  : <td key={i} className={winnerColumns.includes(i) ? 'blogTableWinner' : undefined}><TableCell text={cell} /></td>))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  ),
  scenarios: (b, { L }) => (
    <ol className="blogScenarios">
      {b.items.map((item, i) => (
        <li key={item.title} className="blogScenario neobrutal" data-reveal>
          <div className={`blogScenarioHead blogScenarioHead--${THREE[i % 3]}`}>
            {b.numbered !== false && <span className="blogScenarioNum">{L.caseWord} {i + 1}</span>}
            <h3 className="blogScenarioTitle">{item.title}</h3>
            {item.winner && <span className={`blogScenarioWinner${item.winner.ours ? ' blogScenarioWinner--ours' : ''}`}>{item.winner.name}</span>}
          </div>
          <p className="blogScenarioBody">{item.body}</p>
          {item.art && <div className="blogScenarioArt"><ScenarioArt art={item.art} /></div>}
        </li>
      ))}
    </ol>
  ),
  spreads: (b, { L }) => (
    <div className={b.spreads.length > 1 ? 'blogSpreads blogSpreads--joined neobrutal' : 'blogSpreads'} data-reveal={b.spreads.length > 1 ? '' : undefined}>
      {b.spreads.map((s, i) => (
        <figure key={s.left.headline} className={b.spreads.length > 1 ? 'blogSpread' : 'blogSpread neobrutal'} data-reveal={b.spreads.length > 1 ? undefined : ''}>
          {s.question && (
            <header className="blogSpreadHead">
              {b.spreads.length > 1 && <span className="blogSpreadNo">{i + 1} {L.of} {b.spreads.length}</span>}
              <h3 className="blogSpreadQ">{s.question}</h3>
            </header>
          )}
          <div className="blogSpreadPages">
            {([['left', s.left], ['right', s.right]] as const).map(([side, page]) => (
              <section key={side} className={`blogPage2 blogPage2--${side}${s.edge === side ? ' blogPage2--edge' : ''}`}>
                <p className="blogPage2Name">
                  {page.name}
                  {s.edge === side && <span className="blogEdge">{L.edge}</span>}
                </p>
                <h4 className="blogPage2Head">{page.headline}</h4>
                {page.note && <p className="blogPage2Note">{page.note}</p>}
                {page.points && (
                  <ul className="blogPage2List">
                    {page.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
          {s.caption && <figcaption className="blogSpreadCap">{s.caption}</figcaption>}
        </figure>
      ))}
    </div>
  ),
  plate: (b) => (
    <figure className="blogPlate neobrutal" data-reveal>
      <div className="blogPlateNames">
        <span className="blogPlateName blogPlateName--left">{b.names[0]}</span>
        <span className="blogPlateName blogPlateName--right">{b.names[1]}</span>
      </div>
      {b.rows.map((row) => (
        <div key={row.label} className="blogPlateRow">
          <p className="blogPlateLabel">{row.label}</p>
          {([row.left, row.right] as const).map((cell, i) => (
            <div key={i} className={`blogPlateCell blogPlateCell--${i === 0 ? 'left' : 'right'}`}>
              <div className="blogPlateArtBox">
                <Art art={cell.art} />
              </div>
              <p className="blogPlateCap">{cell.caption}</p>
            </div>
          ))}
        </div>
      ))}
    </figure>
  ),
  triptych: (b) => (
    <figure className="blogTri neobrutal" data-reveal>
      <div className="blogTriNames">
        {b.names.map((n, i) => <span key={n} className={`blogTriName blogTriName--${i}`}>{n}</span>)}
      </div>
      {b.rows.map((row) => (
        <div key={row.label} className="blogTriRow">
          <p className="blogTriLabel">{row.label}</p>
          {row.cells.map((cell, i) => (
            <div key={i} className={`blogTriCell blogTriCell--${i}`} data-name={b.names[i]}>
              {cell.art && <div className="blogPlateArtBox"><Art art={cell.art} /></div>}
              <p className="blogPlateCap">{cell.caption}</p>
            </div>
          ))}
        </div>
      ))}
    </figure>
  ),
  callout: (b) => (
    <aside className={`blogCallout neobrutal${b.ours ? ' blogCallout--ours' : ''}`} data-reveal>
      {b.kicker && <p className="blogCalloutKicker">{b.kicker}</p>}
      <p className="blogCalloutText">{b.text}</p>
      {b.note && <p className="blogCalloutNote">{b.noteLabel && <strong className="blogCalloutNoteLabel">{b.noteLabel}</strong>}{emphasis(b.note)}</p>}
    </aside>
  ),
  panels: (b) => (
    <ol className="blogPanels">
      {b.panels.map((p, i) => (
        <li key={p.title} className={`blogPanelFrame blogPanelFrame--${THREE[i % 3]} neobrutal`} data-reveal>
          <span className="blogPanelNo" aria-hidden="true">{i + 1}</span>
          {p.art && ((PANEL_ART_KEYS as readonly string[]).includes(p.art) ? <PanelArt art={p.art} /> : <div className="blogPlateArtBox"><Art art={p.art} /></div>)}
          <h3 className="blogPanelTitle">{p.title}</h3>
          <p className="blogPanelBody">{p.body}</p>
        </li>
      ))}
    </ol>
  ),
  faq: (b) => (
    <div className="blogFaq">
      {b.items.map((item) => (
        <details key={item.q} className="blogFaqItem neobrutal" data-reveal open={b.openAll || undefined}>
          <summary>
            {item.q}
            {item.lean && <span className={`blogScenarioWinner blogFaqLean${item.lean.ours ? ' blogScenarioWinner--ours' : ''}`}>{item.lean.name}</span>}
          </summary>
          <div className="blogFaqBody"><p>{item.a}</p></div>
        </details>
      ))}
    </div>
  ),
  scorecard: (b, { L }) => <Scorecard names={b.names} rows={b.rows} verdict={b.verdict} labels={L} showTally={b.showTally !== false} />,
  crossover: (b, { L }) => <Crossover from={b.from} to={b.to} kept={b.kept} dropped={b.dropped} labels={L} />,
  manifest: (b, { L }) => <Manifest from={b.from} to={b.to} items={b.items} verdict={b.verdict} labels={L} showTally={b.showTally !== false} />,
  rulings: (b, { L }) => <Rulings names={b.names} items={b.items} verdict={b.verdict} labels={L} showTally={b.showTally !== false} openAll={b.openAll} />,
  forks: (b, { L }) => <Forks rows={b.rows} labels={L} showArt={b.showArt !== false} />,
  quiz: (b) => <FitQuiz quiz={b} />,
  steps: (b, { L }) => <StepChecklist steps={b.steps} labels={L} />,
  compose: (b, { L }) => <Compose parts={b.parts} labels={L} />,
  kinds: (b, { L }) => <KindTabs kinds={b.kinds} labels={L} />,
};

/** 'full': spans the page. 'rail': sits beside its heading and zigzags left and right. */
export const LAYOUT: { [K in Kind]: 'full' | 'rail' } = {
  text: 'rail',
  compare: 'full',
  table: 'full',
  scenarios: 'rail',
  spreads: 'full',
  plate: 'rail',
  triptych: 'full',
  callout: 'rail',
  panels: 'full',
  faq: 'rail',
  scorecard: 'full',
  crossover: 'full',
  manifest: 'full',
  rulings: 'full',
  forks: 'rail',
  quiz: 'rail',
  steps: 'rail',
  compose: 'rail',
  kinds: 'full',
};

const isBuiltin = (type: string): type is Kind => Object.prototype.hasOwnProperty.call(RENDERERS, type);

/** 'full' or 'rail' for any block: built-in, or custom (default 'rail'). */
export function layoutOf(block: BlogBlock, custom: Record<string, CustomBlockDef>): 'full' | 'rail' {
  if (custom[block.type]) return custom[block.type].layout ?? 'rail';
  return isBuiltin(block.type) ? LAYOUT[block.type] : 'rail';
}

/** Draws a block body. A custom block of the same type wins over the built-in one; an unknown type draws nothing
 *  (and warns in development). */
export function renderBlockBody(block: BlogBlock, ctx: Ctx, custom: Record<string, CustomBlockDef> = {}): React.ReactNode {
  const def = custom[block.type];
  if (def) return def.render(block as BlogBlock & Record<string, unknown>, ctx);
  if (isBuiltin(block.type)) return (RENDERERS[block.type] as (b: BuiltinBlock, c: Ctx) => React.ReactNode)(block as BuiltinBlock, ctx);
  if (typeof console !== 'undefined') console.warn(`[blog-kit] No renderer for block type "${block.type}". Register it in BlogConfig.blocks.`);
  return null;
}
