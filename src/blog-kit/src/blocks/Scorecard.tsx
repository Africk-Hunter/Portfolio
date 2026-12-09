import type { ScorecardRow } from '../types';
import type { Labels } from '../options';

type Side = ScorecardRow['edge'];

export interface TallySeg { side: Side; label: string; n: number }

/** The tally bar and counts under a scorecard; shared by the blocks built from it. Left = rival color, right = green. */
export const Tally: React.FC<{ segs: TallySeg[]; verdict?: string }> = ({ segs, verdict }) => (
  <figcaption className="blogScoreTally">
    <div className="blogScoreBar" aria-hidden="true">
      {segs.filter((t) => t.n > 0).map((t) => (
        <span key={t.side} className={`blogScoreSeg blogScoreSeg--${t.side}`} style={{ flexGrow: t.n }}>{t.n}</span>
      ))}
    </div>
    <p className="blogScoreCount">
      {segs.map((t) => <span key={t.side}><i className={`blogScoreSwatch blogScoreSwatch--${t.side}`} aria-hidden="true" />{t.n} {t.label}</span>)}
    </p>
    {verdict && <p className="blogScoreVerdict">{verdict}</p>}
  </figcaption>
);

/**
 * Table x spread x callout: one question per row, both answers side by side, the winner marked
 * with the spread's "Edge" pill, and a tally bar underneath. The tally is counted from the rows,
 * so it can never disagree with them. Left is the rival, right is you.
 */
const Scorecard: React.FC<{ names: [string, string]; rows: ScorecardRow[]; verdict?: string; labels: Labels; showTally?: boolean }> = ({ names, rows, verdict, labels, showTally = true }) => {
  const count = (side: Side) => rows.filter((r) => r.edge === side).length;
  const tally: TallySeg[] = [
    { side: 'left', label: names[0], n: count('left') },
    { side: 'even', label: labels.even, n: count('even') },
    { side: 'right', label: names[1], n: count('right') },
  ];
  return (
    <figure className="blogScore neobrutal" data-reveal>
      <div className="blogScoreNames" aria-hidden="true">
        <span className="blogScoreName blogScoreName--q">{labels.question}</span>
        <span className="blogScoreName blogScoreName--left">{names[0]}</span>
        <span className="blogScoreName blogScoreName--right">{names[1]}</span>
      </div>
      {rows.map((row) => (
        <div key={row.question} className="blogScoreRow">
          <p className="blogScoreQ">{row.question}{row.edge === 'even' && <><br /><span className="blogScoreEven">{labels.even}</span></>}</p>
          {([['left', row.left, names[0]], ['right', row.right, names[1]]] as const).map(([side, text, name]) => (
            <p key={side} className={`blogScoreCell blogScoreCell--${side}${row.edge === side ? ' blogScoreCell--edge' : ''}`}>
              <span className="blogScoreWho">{name}</span>
              {text}
              {row.edge === side && <span className="blogEdge">{labels.edge}</span>}
            </p>
          ))}
        </div>
      ))}
      {showTally ? <Tally segs={tally} verdict={verdict} /> : verdict && <p className="blogScoreVerdict blogScoreVerdict--bare">{verdict}</p>}
    </figure>
  );
};

export default Scorecard;
