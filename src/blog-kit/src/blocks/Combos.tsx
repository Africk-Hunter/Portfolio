import { Art, Mark } from './Crossover';
import { Tally, type TallySeg } from './Scorecard';
import type { ArtKey, ForkRow, ManifestItem, Ruling } from '../types';
import type { Labels } from '../options';

/**
 * Third-generation blocks: each crosses two of the second-generation ones (scorecard, crossover,
 * faq lean). They reuse Tally, Art and Mark, so they cannot drift from their parents.
 */

const FATE_SIDE = { kept: 'right', changed: 'even', left: 'left' } as const;

/** Scorecard x crossover: a packing list for a move. Drawings on top, one row per feature with its fate, a tally by fate. */
export const Manifest: React.FC<{
  from: { name: string; art: ArtKey };
  to: { name: string; art: ArtKey };
  items: ManifestItem[];
  verdict?: string;
  labels: Labels;
  showTally?: boolean;
}> = ({ from, to, items, verdict, labels, showTally = true }) => {
  const FATE_LABEL = { kept: labels.arrives, changed: labels.changes, left: labels.staysBehind } as const;
  const count = (fate: ManifestItem['fate']) => items.filter((i) => i.fate === fate).length;
  const segs: TallySeg[] = [
    { side: 'left', label: FATE_LABEL.left, n: count('left') },
    { side: 'even', label: FATE_LABEL.changed, n: count('changed') },
    { side: 'right', label: FATE_LABEL.kept, n: count('kept') },
  ];
  return (
    <figure className="blogMan neobrutal" data-reveal>
      <div className="blogManArt">
        <div className="blogCrossSide blogCrossSide--from">
          <span className="blogCrossName">{from.name}</span>
          <div className="blogPlateArtBox" aria-hidden="true"><Art art={from.art} /></div>
        </div>
        <svg className="blogCrossArrow" viewBox="0 0 80 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 20h62M52 6l16 14-16 14" />
        </svg>
        <div className="blogCrossSide blogCrossSide--to">
          <span className="blogCrossName">{to.name}</span>
          <div className="blogPlateArtBox" aria-hidden="true"><Art art={to.art} /></div>
        </div>
      </div>
      <ul className="blogManList">
        {items.map((it) => (
          <li key={it.name} className={`blogManItem blogManItem--${it.fate} blogManItem--side-${FATE_SIDE[it.fate]}`}>
            <Mark yes={it.fate !== 'left'} />
            <span className="blogManName">{it.name}</span>
            <span className="blogManFate">{FATE_LABEL[it.fate]}</span>
            {it.note && <span className="blogManNote">{it.note}</span>}
          </li>
        ))}
      </ul>
      {showTally ? <Tally segs={segs} verdict={verdict} /> : verdict && <p className="blogScoreVerdict blogScoreVerdict--bare">{verdict}</p>}
    </figure>
  );
};

/** FAQ lean x scorecard: questions with a favored side, and a tally of the rulings counted from them. */
export const Rulings: React.FC<{ names: [string, string]; items: Ruling[]; verdict?: string; labels: Labels; showTally?: boolean; openAll?: boolean }> = ({ names, items, verdict, labels, showTally = true, openAll }) => {
  const segs: TallySeg[] = [
    { side: 'left', label: names[0], n: items.filter((i) => i.favors === 'left').length },
    { side: 'even', label: labels.either, n: items.filter((i) => i.favors === 'even').length },
    { side: 'right', label: names[1], n: items.filter((i) => i.favors === 'right').length },
  ];
  const nameOf = (f: Ruling['favors']) => (f === 'left' ? names[0] : f === 'right' ? names[1] : labels.either);
  return (
    <div className="blogRulings neobrutal" data-reveal>
      {items.map((it) => (
        <details key={it.q} className={`blogRuling blogRuling--${it.favors}`} open={openAll || undefined}>
          <summary>
            {it.q}
            <span className={`blogScenarioWinner blogFaqLean${it.favors === 'right' ? ' blogScenarioWinner--ours' : ''}${it.favors === 'even' ? ' blogRulingEven' : ''}`}>{nameOf(it.favors)}</span>
          </summary>
          <div className="blogFaqBody"><p>{it.a}</p></div>
        </details>
      ))}
      {showTally ? <Tally segs={segs} verdict={verdict} /> : verdict && <p className="blogScoreVerdict blogScoreVerdict--bare">{verdict}</p>}
    </div>
  );
};

/** FAQ lean x crossover: signposts. A situation, an arrow, and the side to pick drawn out, with the reason. */
export const Forks: React.FC<{ rows: ForkRow[]; labels: Labels; showArt?: boolean }> = ({ rows, labels, showArt = true }) => (
  <ol className="blogForks">
    {rows.map((r) => (
      <li key={r.situation} className={`blogFork neobrutal blogFork--${r.pick.ours ? 'ours' : 'theirs'}`} data-reveal>
        <p className="blogForkIf"><span>{labels.ifWord}</span>{r.situation}</p>
        <svg className="blogForkArrow" viewBox="0 0 80 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 20h62M52 6l16 14-16 14" />
        </svg>
        <div className="blogForkPick">
          {showArt && <div className="blogPlateArtBox"><Art art={r.pick.art} /></div>}
          <span className={`blogScenarioWinner${r.pick.ours ? ' blogScenarioWinner--ours' : ''}`}>{r.pick.name}</span>
          <p className="blogForkWhy">{r.why}</p>
        </div>
      </li>
    ))}
  </ol>
);
