/** Tiny looping drawings for the scenario rows. Motion is CSS only and stops under prefers-reduced-motion. */
const ScenarioArt: React.FC<{ art: 'present' | 'checklist' | 'grow' }> = ({ art }) => (
  <svg className={`scenarioArt scenarioArt--${art}`} viewBox="0 0 120 70" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    {art === 'present' && (
      <>
        {/* A finished diagram on a screen: branches draw out, then the nodes pop in. */}
        <rect x="6" y="4" width="108" height="50" rx="6" fill="#fff" />
        <path d="M60 54v10M44 64h32" />
        <path className="sa-draw sa-d1" pathLength="1" d="M52 29C44 29 42 16 32 16" />
        <path className="sa-draw sa-d2" pathLength="1" d="M52 29C44 29 42 42 32 42" />
        <path className="sa-draw sa-d1" pathLength="1" d="M68 29C76 29 78 16 88 16" />
        <path className="sa-draw sa-d2" pathLength="1" d="M68 29C76 29 78 42 88 42" />
        <rect className="sa-pop sa-p0" x="50" y="23" width="20" height="12" rx="6" style={{ fill: 'var(--rival-fill, #e8e879)' }} />
        <rect className="sa-pop sa-p1" x="16" y="11" width="16" height="10" rx="5" fill="#fff" />
        <rect className="sa-pop sa-p2" x="16" y="37" width="16" height="10" rx="5" fill="#fff" />
        <rect className="sa-pop sa-p1" x="88" y="11" width="16" height="10" rx="5" fill="#fff" />
        <rect className="sa-pop sa-p2" x="88" y="37" width="16" height="10" rx="5" fill="#fff" />
      </>
    )}
    {art === 'checklist' && (
      <>
        {/* A checklist on a card: items tick off one after another. */}
        <rect x="14" y="4" width="92" height="62" rx="7" fill="#fff" />
        <rect x="26" y="16" width="12" height="12" rx="3" />
        <rect x="26" y="40" width="12" height="12" rx="3" />
        <path d="M46 22h40M46 46h30" strokeWidth="3" />
        <path className="sa-tick sa-t1" pathLength="1" d="M28 22l3 3 5-6" strokeWidth="3" />
        <path className="sa-tick sa-t2" pathLength="1" d="M28 46l3 3 5-6" strokeWidth="3" />
      </>
    )}
    {art === 'grow' && (
      <>
        {/* A tree that keeps adding branches; only the newest one is opened. */}
        <path d="M18 35H44M44 35C54 35 54 18 64 18M44 35C54 35 54 52 64 52" />
        <path className="sa-draw sa-g1" pathLength="1" d="M80 18C88 18 88 8 96 8M80 18C88 18 88 28 96 28" />
        <path className="sa-draw sa-g2" pathLength="1" d="M80 52H96" />
        <rect x="4" y="27" width="20" height="16" rx="6" style={{ fill: 'var(--ours-fill, var(--blog-leaf, #41bc28))' }} />
        <rect x="62" y="11" width="22" height="14" rx="6" fill="#fff" />
        <rect x="62" y="45" width="22" height="14" rx="6" fill="#fff" />
        <rect className="sa-pop sa-g1" x="96" y="2" width="18" height="12" rx="5" fill="#fff" />
        <rect className="sa-pop sa-g1" x="96" y="22" width="18" height="12" rx="5" style={{ fill: 'var(--blog-link, #e8e879)' }} />
        <rect className="sa-pop sa-g2" x="96" y="46" width="18" height="12" rx="5" fill="#fff" />
      </>
    )}
  </svg>
);

export default ScenarioArt;
