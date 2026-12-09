import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KindTab } from '../types';
import type { Labels } from '../options';
import { useBlog } from '../config';
import { Art } from './Crossover';
import { LinkOutIcon } from '../icons';

// Divider tabs, like the tabbed dividers in a card file: one kind of tool open at a time, with a large example
// drawing and its strengths, weaknesses and apps. Every panel is in the markup (inactive ones are `hidden`), so the
// whole section prerenders and is readable without the script. The first tab is open on the server and the client.
//
// Switching: the open panel's parts pop out one by one, the frame (the "stage") resizes smoothly to the next
// panel's height, and the next panel's parts pop in one by one. Timings match blog.scss (.blogKindsPop).

const STAGGER = 35;
const POP_OUT = 130;

const KindTabs: React.FC<{ kinds: KindTab[]; labels: Labels }> = ({ kinds, labels: L }) => {
  const { Link } = useBlog();
  const [selected, setSelected] = useState(0); // the tab that is lit
  const [shown, setShown] = useState(0); // the panel on stage
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const fromHeight = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Parts pop in this order: the figure, the name, each paragraph, then the three fact boxes.
  const parts = (k: KindTab) => 5 + k.body.length;

  // Phones: the tabs are pinned above the panel, so after reading down a long panel, bring the next panel's top
  // up to just under them.
  const bar = useRef<HTMLDivElement>(null);
  const bringPanelUp = () => {
    const el = stage.current;
    if (!el || !bar.current || !window.matchMedia('(max-width: 576px)').matches) return;
    const gap = el.getBoundingClientRect().top - bar.current.getBoundingClientRect().bottom;
    if (gap < -1) window.scrollBy({ top: gap, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const select = (next: number) => {
    setSelected(next);
    bringPanelUp();
    if (next === shown && phase === 'idle') return;
    window.clearTimeout(timer.current);
    const el = stage.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(next);
      setPhase('idle');
      return;
    }
    el.style.height = `${el.offsetHeight}px`; // hold the frame while the old parts leave
    setPhase('out');
    timer.current = window.setTimeout(() => {
      fromHeight.current = el.offsetHeight;
      setShown(next);
      setPhase('in');
    }, POP_OUT + STAGGER * (parts(kinds[shown]) - 1));
  };

  // After the next panel mounts: measure it and resize the frame from the old height to the new one.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || phase !== 'in' || fromHeight.current === null) return;
    el.style.height = 'auto';
    const to = el.offsetHeight;
    el.style.height = `${fromHeight.current}px`;
    void el.offsetHeight; // commit the start height so the change animates
    el.style.height = `${to}px`;
    fromHeight.current = null;
    timer.current = window.setTimeout(() => {
      el.style.height = '';
      setPhase('idle');
    }, 180 + STAGGER * parts(kinds[shown]));
  }, [phase, shown, kinds]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = kinds.length;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % n
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i - 1 + n) % n
      : e.key === 'Home' ? 0
      : e.key === 'End' ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

  return (
    <div className="blogKinds" data-reveal>
      <div ref={bar} className="blogKindsTabs" role="tablist" aria-label="Kinds of brainstorming tools">
        {kinds.map((k, i) => (
          <button
            key={k.name}
            ref={(el) => { tabs.current[i] = el; }}
            id={`${base}t${i}`}
            type="button"
            role="tab"
            aria-selected={i === selected}
            aria-controls={`${base}p${i}`}
            tabIndex={i === selected ? 0 : -1}
            className={`blogKindsTab blogKindsTab--${k.color}${i === selected ? ' is-active' : ''}`}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="blogKindsTabNo" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="blogKindsTabName">{k.name}</span>
            <span className="blogKindsTabLine">{k.tagline}</span>
          </button>
        ))}
      </div>
      <div ref={stage} className={`blogKindsStage blogKindsStage--${kinds[selected].color}`}>
        {kinds.map((k, i) => (
          <section
            key={k.name}
            id={`${base}p${i}`}
            role="tabpanel"
            aria-labelledby={`${base}t${i}`}
            hidden={i !== shown}
            className={`blogKindsPanel blogKindsPanel--${k.color}${i === shown && phase !== 'idle' ? ` is-${phase}` : ''}`}
          >
            <figure className="blogKindsFig">
              <div className="blogKindsPop" style={at(0)}>
                <div className="blogKindsArt"><Art art={k.art} /></div>
                <figcaption className="blogKindsCap">{k.caption}</figcaption>
              </div>
            </figure>
            <div className="blogKindsText">
              <h3 className="blogKindsName blogKindsPop" style={at(1)}>{k.name}</h3>
              {k.body.map((p, j) => <p key={p} className="blogKindsP blogKindsPop" style={at(2 + j)}>{p}</p>)}
            </div>
            <dl className="blogKindsFacts">
              <div className="blogKindsFact blogKindsFact--good blogKindsPop" style={at(2 + k.body.length)}><dt>{L.goodAt}</dt><dd>{k.good}</dd></div>
              <div className="blogKindsFact blogKindsFact--weak blogKindsPop" style={at(3 + k.body.length)}><dt>{L.weakAt}</dt><dd>{k.weak}</dd></div>
              <div className="blogKindsFact blogKindsFact--apps blogKindsPop" style={at(4 + k.body.length)}>
                <dt>{L.apps}</dt>
                <dd>
                  <ul className="blogKindsApps">{k.apps.map((a) => (
                    <li key={a.name}>
                      {!a.href ? <span>{a.name}</span>
                        : a.href.startsWith('/') ? <Link href={a.href}>{a.name}</Link>
                        : <a href={a.href} target="_blank" rel="noopener noreferrer">{a.name}<span className="blogKindsAppsOut"><LinkOutIcon /></span></a>}
                    </li>
                  ))}</ul>
                  {k.appsNote && <p className="blogKindsAppsNote">{k.appsNote}</p>}
                </dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
};

export default KindTabs;
