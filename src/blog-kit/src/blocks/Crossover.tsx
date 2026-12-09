import PlateArt, { PLATE_ART_KEYS } from '../art/PlateArt';
import type { ArtKey } from '../types';
import type { Labels } from '../options';
import { useBlog } from '../config';

/** Draws a drawing key: your `config.art` first, then the built-in plate drawings. Unknown keys draw nothing. */
export const Art: React.FC<{ art: ArtKey; view?: string; label?: string }> = ({ art, view, label }) => {
  const Custom = useBlog().art[art];
  if (Custom) return <Custom view={view} label={label} />;
  return (PLATE_ART_KEYS as readonly string[]).includes(art) ? <PlateArt art={art} /> : null;
};

export const Mark: React.FC<{ yes: boolean }> = ({ yes }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={yes ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Plate x panels x Yes/No pills: what happens to a thing when it moves across. The rival's drawing,
 * an arrow, ours, then two lists: what arrives and what stays behind. Marks plus words, never color alone.
 */
const Crossover: React.FC<{
  from: { name: string; art: ArtKey };
  to: { name: string; art: ArtKey };
  kept: string[];
  dropped: string[];
  labels: Labels;
}> = ({ from, to, kept, dropped, labels }) => (
  <figure className="blogCross neobrutal" data-reveal>
    <div className="blogCrossArt">
      <div className="blogCrossSide blogCrossSide--from">
        <span className="blogCrossName">{from.name}</span>
        <div className="blogPlateArtBox"><Art art={from.art} /></div>
      </div>
      <svg className="blogCrossArrow" viewBox="0 0 80 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 20h62M52 6l16 14-16 14" />
      </svg>
      <div className="blogCrossSide blogCrossSide--to">
        <span className="blogCrossName">{to.name}</span>
        <div className="blogPlateArtBox"><Art art={to.art} /></div>
      </div>
    </div>
    <div className="blogCrossLists">
      <section className="blogCrossList blogCrossList--kept">
        <h3 className="blogCrossHead">{labels.comesAcross}<span className="blogCrossCount">{kept.length}</span></h3>
        <ul>{kept.map((k) => <li key={k}><Mark yes />{k}</li>)}</ul>
      </section>
      <section className="blogCrossList blogCrossList--dropped">
        <h3 className="blogCrossHead">{labels.staysBehind}<span className="blogCrossCount">{dropped.length}</span></h3>
        <ul>{dropped.map((k) => <li key={k}><Mark yes={false} />{k}</li>)}</ul>
      </section>
    </div>
  </figure>
);

export default Crossover;
