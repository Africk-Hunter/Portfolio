import React from 'react';
import { useRouteError } from 'react-router-dom';

// Shown in place of a page when it throws while loading or rendering (the routes' errorElement in main.jsx).
// Self-contained on purpose: inline styles in the zine's colours and no ZineShell / zine.scss, so it still renders when
// the crash came from shared zine code or a page chunk failed to download (e.g. a stale tab after a deploy).
const PAPER = '#F2EFDF', PEAT = '#261E16', INK2 = '#5E5A48', TANGERINE = '#FF6B2C';
const SERIF = "'Fraunces', Georgia, serif";

const button = {
  display: 'inline-flex', alignItems: 'center', padding: '11px 22px', borderRadius: '26px 36px 28px 40px / 34px 26px 38px 28px',
  border: '2px solid rgba(38, 30, 22, .55)', font: "700 18px/1.6 'Bricolage Grotesque', system-ui, sans-serif", color: PEAT,
  textDecoration: 'none', cursor: 'pointer',
  boxShadow: 'inset 0 2px 0 rgba(255,255,255,.75), inset 0 -4px 6px rgba(52,80,43,.18), 0 3px 0 rgba(38,30,22,.2), 0 14px 22px -10px rgba(18,37,29,.4)',
};

export default function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  const detail = import.meta.env.DEV && (error?.stack || error?.message || String(error));

  return (
    <main style={{
      position: 'fixed', inset: 0, overflow: 'auto', display: 'grid', alignContent: 'center', padding: '60px 6vw',
      background: PAPER, color: PEAT, font: "400 18px/1.6 'Bricolage Grotesque', system-ui, sans-serif",
    }}>
      <p style={{ margin: 0, font: "400 14px/1.4 'DotGothic16', monospace", letterSpacing: '.04em', textTransform: 'uppercase', color: TANGERINE }}>
        Error &middot; Printing fault
      </p>
      <h1 style={{ margin: '10px 0 0', font: `700 clamp(40px, 6vw, 84px)/.95 ${SERIF}`, letterSpacing: '-.03em' }}>
        Something tore
      </h1>
      <p style={{ maxWidth: '36ch', margin: '16px 0 0', font: `italic 300 clamp(19px, 2vw, 24px)/1.35 ${SERIF}`, color: INK2 }}>
        This page hit a snag while loading. Reloading usually fixes it.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
        <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: `linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,0) 50%), ${TANGERINE}` }}>
          Reload the page
        </button>
        {/* a plain link, not <Link>: a full load starts the app fresh instead of reusing the broken state */}
        <a href="/" style={{ ...button, background: 'linear-gradient(180deg, rgba(255,255,255,.6), rgba(255,255,255,0) 50%), #C5D77E' }}>
          Back to the cover
        </a>
      </div>
      {detail && (
        <pre style={{ marginTop: 32, padding: 16, maxWidth: '100%', overflow: 'auto', whiteSpace: 'pre-wrap', fontSize: 13, background: 'rgba(38,30,22,.06)', borderRadius: 8 }}>
          {detail}
        </pre>
      )}
    </main>
  );
}
