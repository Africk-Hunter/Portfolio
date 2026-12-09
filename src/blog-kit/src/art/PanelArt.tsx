export const PANEL_ART_KEYS = ['file', 'menu', 'tree'] as const;

/** Small line drawings for the how-to panels, in the manual-diagram style: thick strokes, no shading. 160x110 viewBox. */
const PanelArt: React.FC<{ art: string }> = ({ art }) => (
  <svg className="blogPanelArt" viewBox="0 0 160 110" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {art === 'file' && (
      <>
        <path d="M52 14h38l24 24v58H52z" fill="var(--panel-fill)" />
        <path d="M90 14v24h24" />
        <text x="83" y="78" textAnchor="middle" fontSize="22" fontWeight="700" fontFamily="inherit" fill="currentColor" stroke="none">.md</text>
      </>
    )}
    {art === 'menu' && (
      <>
        <rect x="26" y="14" width="108" height="82" rx="8" fill="var(--panel-fill)" />
        <path d="M40 34h50" />
        <rect x="36" y="48" width="88" height="20" rx="5" fill="currentColor" />
        <path d="M46 58h40" stroke="var(--panel-fill)" />
        <path d="M40 84h36" />
      </>
    )}
    {art === 'tree' && (
      <>
        <path d="M80 36v14M30 64V50h100v14M80 50v14" />
        <rect x="58" y="14" width="44" height="22" rx="6" fill="var(--panel-fill)" />
        <rect x="10" y="64" width="40" height="22" rx="6" fill="var(--panel-fill)" />
        <rect x="60" y="64" width="40" height="22" rx="6" fill="var(--panel-fill)" />
        <rect x="110" y="64" width="40" height="22" rx="6" fill="var(--panel-fill)" />
      </>
    )}
  </svg>
);

export default PanelArt;
