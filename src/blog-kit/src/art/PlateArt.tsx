/** Field-guide drawings for plate, crossover, manifest and forks: thick outlines, flat accent fills, no shading.
 *  220x150 viewBox. Fills come from `.plateFill--<color>` classes so they follow the --blog-* palette. */

export const PLATE_ART_KEYS = ['web', 'tree', 'radial', 'conceptMap', 'page', 'cards', 'project', 'drag', 'reminder', 'priority', 'lock'] as const;

const PlateArt: React.FC<{ art: string }> = ({ art }) => (
  <svg className="blogPlateArt" viewBox="0 0 220 150" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {art === 'web' && (
      <>
        <path d="M44 42L116 26M116 26L176 66M44 42L86 92M86 92L116 26M86 92L160 118M176 66L160 118M44 124L86 92M44 124L44 42" />
        <circle cx="44" cy="42" r="14" className="plateFill--sky" />
        <circle cx="116" cy="26" r="14" className="plateFill--sky" />
        <circle cx="176" cy="66" r="14" className="plateFill--sky" />
        <circle cx="86" cy="92" r="14" className="plateFill--sky" />
        <circle cx="160" cy="118" r="14" className="plateFill--sky" />
        <circle cx="44" cy="124" r="14" className="plateFill--sky" />
      </>
    )}
    {art === 'tree' && (
      <>
        <path d="M110 40v14M40 70V54h140v16M110 54v16M40 100v12M40 112h-18v8M40 112h18v8" />
        <rect x="80" y="14" width="60" height="26" rx="6" className="plateFill--leaf" />
        <rect x="16" y="70" width="48" height="26" rx="6" className="plateFill--indigo" />
        <rect x="86" y="70" width="48" height="26" rx="6" className="plateFill--sky" />
        <rect x="156" y="70" width="48" height="26" rx="6" className="plateFill--link" />
        <rect x="4" y="120" width="36" height="22" rx="5" className="plateFill--sky" />
        <rect x="46" y="120" width="36" height="22" rx="5" className="plateFill--link" />
      </>
    )}
    {art === 'radial' && (
      <>
        {/* A mind map: one central topic, branches radiating in every direction, a keyword at each tip. */}
        <path d="M110 75L110 22M110 75L172 40M110 75L190 84M110 75L160 128M110 75L58 128M110 75L28 84M110 75L48 40" />
        <rect x="84" y="62" width="52" height="26" rx="13" className="plateFill--link" />
        <rect x="90" y="6" width="40" height="18" rx="9" fill="#fff" />
        <rect x="156" y="26" width="40" height="18" rx="9" fill="#fff" />
        <rect x="176" y="76" width="40" height="18" rx="9" fill="#fff" />
        <rect x="140" y="124" width="40" height="18" rx="9" fill="#fff" />
        <rect x="38" y="124" width="40" height="18" rx="9" fill="#fff" />
        <rect x="4" y="76" width="40" height="18" rx="9" fill="#fff" />
        <rect x="24" y="26" width="40" height="18" rx="9" fill="#fff" />
      </>
    )}
    {art === 'conceptMap' && (
      <>
        {/* A concept map: concepts in boxes, general above specific, a label on every line, one cross-link between branches. */}
        <path d="M110 34v16M60 50h100M60 50v16M160 50v16M60 92v28M160 92v28" />
        <path d="M94 133h32" strokeDasharray="2 7" strokeWidth="3" />
        <rect x="76" y="8" width="68" height="26" rx="6" className="plateFill--sky" />
        <rect x="26" y="66" width="68" height="26" rx="6" fill="#fff" />
        <rect x="126" y="66" width="68" height="26" rx="6" fill="#fff" />
        <rect x="26" y="120" width="68" height="26" rx="6" fill="#fff" />
        <rect x="126" y="120" width="68" height="26" rx="6" fill="#fff" />
        <rect x="42" y="43" width="36" height="14" rx="7" className="plateFill--link" strokeWidth="3" />
        <rect x="142" y="43" width="36" height="14" rx="7" className="plateFill--link" strokeWidth="3" />
        <rect x="42" y="99" width="36" height="14" rx="7" className="plateFill--link" strokeWidth="3" />
        <rect x="142" y="99" width="36" height="14" rx="7" className="plateFill--link" strokeWidth="3" />
      </>
    )}
    {art === 'page' && (
      <>
        <rect x="52" y="10" width="116" height="130" rx="6" fill="#fff" />
        <path d="M70 34h50" strokeWidth="7" />
        <path d="M70 58h80M70 74h72M70 90h80M70 106h48" />
      </>
    )}
    {art === 'cards' && (
      <>
        <rect x="14" y="14" width="96" height="52" rx="8" className="plateFill--leaf" />
        <rect x="110" y="36" width="96" height="52" rx="8" className="plateFill--indigo" />
        <rect x="14" y="80" width="96" height="52" rx="8" className="plateFill--sky" />
        <rect x="110" y="100" width="96" height="40" rx="8" className="plateFill--link" />
        <path d="M28 34h40M124 56h40M28 100h40M124 118h40" stroke="#fff" />
        <path d="M28 34h40M28 100h40M124 118h40" stroke="#111" />
      </>
    )}
    {art === 'project' && (
      <>
        {/* One idea holding a checklist, a note and a link, each its own card. */}
        <path d="M110 38v12M34 62V50h152v12M34 50v0M110 50v12" />
        <rect x="70" y="12" width="80" height="26" rx="6" className="plateFill--leaf" />
        <rect x="8" y="62" width="60" height="78" rx="7" className="plateFill--sky" />
        <path d="M18 80l4 4 7-8M36 80h22M18 102l4 4 7-8M36 102h22M18 124h12M36 124h22" strokeWidth="3" />
        <rect x="80" y="62" width="60" height="78" rx="7" className="plateFill--indigo" />
        <path d="M90 82h40M90 98h40M90 114h26" stroke="#fff" strokeWidth="3" />
        <rect x="152" y="62" width="60" height="78" rx="7" className="plateFill--link" />
        <path d="M170 100a9 9 0 0 1 0-13l6-6a9 9 0 0 1 13 13l-3 3M194 102a9 9 0 0 1 0 13l-6 6a9 9 0 0 1-13-13l3-3" strokeWidth="3" />
      </>
    )}
    {art === 'drag' && (
      <>
        {/* A card lifted from one branch and dropped on another. */}
        <path d="M110 38v12M40 62V50h140v12M40 50v12M180 50v12" />
        <rect x="80" y="12" width="60" height="26" rx="6" className="plateFill--leaf" />
        <rect x="14" y="62" width="52" height="26" rx="6" className="plateFill--indigo" />
        <rect x="154" y="62" width="52" height="26" rx="6" className="plateFill--link" />
        <rect x="14" y="112" width="52" height="26" rx="6" className="plateFill--sky" strokeDasharray="2 8" />
        <path d="M40 90v18M34 102l6 8 6-8" strokeWidth="4" />
        <rect x="124" y="104" width="52" height="26" rx="6" className="plateFill--sky" />
        <path d="M130 120l12 0M136 114l6 6-6 6" stroke="#111" strokeWidth="3" />
      </>
    )}
    {art === 'reminder' && (
      <>
        {/* A card with a reminder: a clock and a repeat arrow. */}
        <rect x="14" y="20" width="192" height="110" rx="10" fill="#fff" />
        <rect x="14" y="20" width="192" height="30" rx="10" className="plateFill--sky" />
        <path d="M30 35h60" stroke="#111" strokeWidth="5" />
        <circle cx="64" cy="92" r="26" className="plateFill--link" />
        <path d="M64 76v16l11 7" strokeWidth="4" />
        <path d="M118 82h64M118 102h44" strokeWidth="3" />
        <path d="M172 100a10 10 0 1 1 3 7M172 92v8h8" strokeWidth="3" />
      </>
    )}
    {art === 'priority' && (
      <>
        {/* A stack of ideas where the high-priority ones carry a flag and the rest are dimmed. */}
        <rect x="14" y="14" width="192" height="30" rx="7" className="plateFill--leaf" />
        <rect x="14" y="60" width="192" height="30" rx="7" fill="#fff" opacity="0.45" />
        <rect x="14" y="106" width="192" height="30" rx="7" className="plateFill--indigo" />
        <path d="M30 29h70M30 75h70" strokeWidth="3" />
        <path d="M30 121h70" stroke="#fff" strokeWidth="3" />
        <path d="M172 24v22M172 24h22l-6 7 6 7h-22" className="plateFill--link" strokeWidth="3" />
        <path d="M172 116v22M172 116h22l-6 7 6 7h-22" className="plateFill--link" strokeWidth="3" />
      </>
    )}
    {art === 'lock' && (
      <>
        {/* A private note: a page of text behind a padlock. */}
        <rect x="40" y="10" width="140" height="130" rx="8" className="plateFill--vault" />
        <path d="M60 36h60M60 54h100M60 72h100" stroke="#fff" strokeWidth="3" />
        <rect x="116" y="92" width="64" height="50" rx="8" className="plateFill--link" />
        <path d="M132 92V80a16 16 0 0 1 32 0v12" strokeWidth="5" />
        <circle cx="148" cy="116" r="6" fill="#111" />
      </>
    )}
  </svg>
);

export default PlateArt;
