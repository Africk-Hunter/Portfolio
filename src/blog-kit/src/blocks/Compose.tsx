import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Art, Mark } from './Crossover';
import type { ChatMessage, Part, TreeNode } from '../compose';
import { DEFAULT_LABELS, type Labels } from '../options';
import { useBlog } from '../config';

const MAX_DEPTH = 5;

const LabelsCtx = createContext<Labels>(DEFAULT_LABELS);

/** Copies a prompt; the label says "Copied" for a moment after. */
const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [done, setDone] = useState(false);
  const L = useContext(LabelsCtx);
  const copy = () => {
    void navigator.clipboard?.writeText(text).then(() => {
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    });
  };
  return <button type="button" className="blogCxCopy neobrutal-button" onClick={copy}>{done ? L.copied : L.copy}</button>;
};

const Message: React.FC<{ m: ChatMessage }> = ({ m }) => {
  const L = useContext(LabelsCtx);
  return (
  <li className={`blogCxMsg blogCxMsg--${m.from}`}>
    <span className="blogCxMsgWho">{m.from === 'you' ? L.you : L.assistant}{m.label && <b>{m.label}</b>}</span>
    <div className="blogCxBubble">
      {m.text && <p>{m.text}</p>}
      {m.list && <ul>{m.list.map((it) => <li key={it}>{it}</li>)}</ul>}
    </div>
    {m.copy && m.text && <CopyButton text={m.text} />}
  </li>
  );
};

/** How many messages a chat shows on a phone before the rest fold behind a button (blog.scss). */
const CHAT_FOLD = 3;

const Chat: React.FC<{ messages: ChatMessage[]; style?: React.CSSProperties }> = ({ messages, style }) => {
  const [open, setOpen] = useState(false);
  const L = useContext(LabelsCtx);
  const rest = messages.length - CHAT_FOLD;
  return (
    <>
      <ol style={style} className={`blogCxChat${open ? ' is-open' : ''}`}>
        {messages.map((m, n) => <Message key={n} m={m} />)}
      </ol>
      {rest > 0 && !open && (
        <button type="button" className="blogCxChatMore neobrutal-button" onClick={() => setOpen(true)}>
          {L.chatMore.replace('{n}', String(rest))}
        </button>
      )}
    </>
  );
};

/** Text with inline Markdown links, `==highlights==` and `*emphasis*`. `[label](https://...)` opens in a new tab;
 *  `[label](/path)` is an internal link that stays in the tab (through your configured Link). */
const Inline: React.FC<{ text: string }> = ({ text }) => {
  const { Link } = useBlog();
  const out: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)|==([^=]+)==|\*([^*\s][^*]*)\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[4] !== undefined
      ? <em key={m.index}>{m[4]}</em>
      : m[3] !== undefined
      ? <mark key={m.index} className="blogCxMark">{m[3]}</mark>
      : m[2].startsWith('/')
        ? <Link key={m.index} className="blogCxLink" href={m[2]}>{m[1]}</Link>
        : <a key={m.index} className="blogCxLink" href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
};

/** One node of a `tree` part with its leaves and child branches. */
const Branch: React.FC<{ node: TreeNode; depth: number }> = ({ node, depth }) => (
  <>
    <span className={`blogCxTreeNode blogCxTone--${node.tone ?? 'paper'}`}>{node.text}{node.tag && <span className="blogCxTag">{node.tag}</span>}</span>
    {node.leaves && node.leaves.length > 0 && (
      <ul className={`blogCxTreeLeaves blogCxTreeLeaves--${node.leafShape ?? 'card'}`}>
        {node.leaves.map((l) => <li key={l.text} className={`blogCxTone--${l.tone ?? 'paper'}`}>{l.text}{l.tag && <span className="blogCxTag">{l.tag}</span>}</li>)}
      </ul>
    )}
    {node.children && node.children.length > 0 && depth < MAX_DEPTH && (
      <ul className="blogCxTreeKids">
        {node.children.map((c) => <li key={c.text} className="blogCxTreeKid" style={c.grow ? { flexGrow: c.grow } : undefined}><Branch node={c} depth={depth + 1} /></li>)}
      </ul>
    )}
  </>
);

/** The S-curve from a parent's bottom edge to a child's top edge. */
const sCurve = (x1: number, y1: number, x2: number, y2: number) => {
  const my = (y1 + y2) / 2;
  return `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
};

/** Every connector in a drawn tree, measured from the laid-out boxes. A stacked leaf column hangs off one spine
 *  to its left, each leaf joined by a rounded elbow; every other child gets its own curve from the parent. */
const treeWires = (tree: HTMLElement): string[] => {
  const base = tree.getBoundingClientRect();
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top, cx: r.left - base.left + r.width / 2, cy: r.top - base.top + r.height / 2 };
  };
  const paths: string[] = [];
  const walk = (holder: Element) => {
    const head = holder.querySelector(':scope > :not(svg)');
    if (!head) return;
    const p = box(head);
    // Lines leave the parent's bottom edge spread toward the child they go to, not bunched at one point.
    const reach = Math.max(0, (p.r - p.l) / 2 - 16);
    const from = (x: number) => p.cx + Math.max(-reach, Math.min(reach, (x - p.cx) * 0.3));
    const kids = [...holder.querySelectorAll(':scope > .blogCxTreeKids > .blogCxTreeKid')];
    const cards = [...holder.querySelectorAll(':scope > .blogCxTreeCards > *')];
    const leafBoxes = [...holder.querySelectorAll(':scope > .blogCxTreeLeaves > li')].map(box);
    const stacked = leafBoxes.length > 1 && leafBoxes[1].t >= leafBoxes[0].b;
    // Cards drawn below a stack of leaves hang off the stack's spine instead of a curve of their own.
    const cardBoxes = cards.map(box);
    const onSpine = stacked ? cardBoxes.filter((c) => c.t >= leafBoxes[leafBoxes.length - 1].b) : [];
    for (const c of [...kids.map((k) => box(k.firstElementChild!)), ...cardBoxes.filter((c) => !onSpine.includes(c))]) {
      paths.push(sCurve(from(c.cx), p.b, c.cx, c.t));
    }
    const leaves = [...leafBoxes, ...onSpine];
    if (stacked) {
      const x = Math.min(...leaves.map((l) => l.l)) - 14;
      const rad = 9;
      const last = leaves[leaves.length - 1];
      paths.push(`${sCurve(from(x), p.b, x, leaves[0].t)}V${last.cy - rad}`);
      for (const l of leaves) paths.push(`M${x} ${l.cy - rad}Q${x} ${l.cy} ${x + rad} ${l.cy}H${l.l}`);
    } else {
      for (const l of leaves) paths.push(sCurve(from(l.cx), p.b, l.cx, l.t));
    }
    kids.forEach(walk);
  };
  walk(tree);
  return paths;
};

/** A `tree` part. Prerenders with plain CSS connectors; once laid out on a wide screen, the connectors are
 *  redrawn as curves in an SVG behind the boxes. */
export const Tree: React.FC<{ root: TreeNode; style?: React.CSSProperties }> = ({ root, style }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [wires, setWires] = useState<{ d: string[]; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const tree = ref.current;
    if (!tree) return;
    const wide = window.matchMedia('(min-width: 700px)');
    const draw = () => setWires(wide.matches ? { d: treeWires(tree), w: tree.offsetWidth, h: tree.offsetHeight } : null);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(tree);
    wide.addEventListener('change', draw);
    void document.fonts?.ready.then(draw);
    return () => { ro.disconnect(); wide.removeEventListener('change', draw); };
  }, []);

  return (
    <div ref={ref} style={style} className={`blogCxTree${wires ? ' is-drawn' : ''}`}>
      {wires && (
        <svg className="blogCxTreeWires" width={wires.w} height={wires.h} viewBox={`0 0 ${wires.w} ${wires.h}`} aria-hidden="true">
          {wires.d.map((d) => <path key={d} d={d} />)}
        </svg>
      )}
      <Branch node={root} depth={0} />
    </div>
  );
};

const partStyle =(p: Part): React.CSSProperties | undefined =>
  p.grow || p.align ? { flexGrow: p.grow, flexBasis: p.grow ? 0 : undefined, alignSelf: p.align && ({ start: 'flex-start', center: 'center', end: 'flex-end' } as const)[p.align] } : undefined;

/** Renders the parts of a `compose` block. Pure data in, markup out; no state, so it prerenders. */
const Parts: React.FC<{ parts: Part[]; depth?: number }> = ({ parts, depth = 0 }) => {
  const { Link } = useBlog();
  if (depth > MAX_DEPTH) return null;
  return (
    <>
      {parts.map((p, i) => {
        const style = partStyle(p);
        const key = `${p.kind}-${i}`;
        switch (p.kind) {
          case 'text':
            return <p key={key} style={style} className={`blogCxText blogCxText--${p.size ?? 'md'}${p.weight === 'bold' ? ' is-bold' : ''}${p.eyebrow ? ' is-eyebrow' : ''}`}><Inline text={p.text} /></p>;
          case 'list':
            return (
              <ul key={key} style={style} className={`blogCxList blogCxList--${p.marks ?? 'dot'}`}>
                {p.items.map((it, n) => (
                  <li key={it}>
                    {p.marks === 'check' || p.marks === 'cross' ? <Mark yes={p.marks === 'check'} /> : p.marks === 'number' ? <b>{n + 1}</b> : null}
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            );
          case 'pills':
            return (
              <ul key={key} style={style} className="blogCxPills">
                {p.items.map((it) => <li key={it.text} className={`blogCxPill blogCxTone--${it.tone ?? 'paper'}`}>{it.text}</li>)}
              </ul>
            );
          case 'art':
            return (
              <figure key={key} style={style} className="blogCxArt">
                <div className="blogPlateArtBox"><Art art={p.art} /></div>
                {p.caption && <figcaption className="blogPlateCap">{p.caption}</figcaption>}
              </figure>
            );
          case 'figure':
            return (
              <figure key={key} style={style} className="blogCxKindArt">
                <div className="blogKindsArt"><Art art={p.art} view={p.view} label={p.label} /></div>
                {p.caption && <figcaption className="blogCxKindCap">{p.caption}</figcaption>}
              </figure>
            );
          case 'stat':
            return (
              <div key={key} style={style} className={`blogCxStat blogCxTone--${p.tone ?? 'paper'} neobrutal`}>
                <b>{p.value}</b>
                <span>{p.label}</span>
              </div>
            );
          case 'card':
            return (
              <div key={key} style={style} className={`blogCxCard blogCxTone--${p.tone ?? 'paper'} neobrutal`}>
                {p.title && <h3 className="blogCxCardTitle">{p.title}</h3>}
                <Parts parts={p.parts} depth={depth + 1} />
              </div>
            );
          case 'row':
            return <div key={key} style={style} className={`blogCxRow blogCxGap--${p.gap ?? 'md'}`}><Parts parts={p.parts} depth={depth + 1} /></div>;
          case 'stack':
            return <div key={key} style={style} className={`blogCxStack blogCxGap--${p.gap ?? 'md'}`}><Parts parts={p.parts} depth={depth + 1} /></div>;
          case 'rule':
            return <hr key={key} className="blogCxRule" />;
          case 'tree':
            return <Tree key={key} style={style} root={p.root} />;
          case 'code':
            return (
              <figure key={key} style={style} className="blogCxCode">
                {p.label && <figcaption className="blogCxCodeLabel">{p.label}</figcaption>}
                <pre><code>{p.text}</code></pre>
              </figure>
            );
          case 'pile':
            return (
              <div key={key} style={style} className="blogCxPile">
                <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
                {p.more && <p className="blogCxPileMore">{p.more}</p>}
              </div>
            );
          case 'connect':
            return (
              <div key={key} style={style} className="blogCxConnect">
                <span className="blogCxConnectIdea">{p.labels && <small>{p.labels[0]}</small>}{p.a}</span>
                <span className="blogCxConnectIdea">{p.labels && <small>{p.labels[1]}</small>}{p.b}</span>
                <svg className="blogCxConnectLines" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M25 0 C25 24 50 16 50 40 M75 0 C75 24 50 16 50 40" />
                </svg>
                <span className="blogCxConnectResult">{p.labels && <small>{p.labels[2]}</small>}{p.result}</span>
              </div>
            );
          case 'button': {
            const cls = `blogCxBtn${p.secondary ? ' blogCxBtn--secondary' : ''}`;
            if (p.href.startsWith('/')) return <Link key={key} style={style} className={cls} href={p.href}>{p.label}</Link>;
            if (/^https?:\/\//.test(p.href)) return <a key={key} style={style} className={cls} href={p.href} target="_blank" rel="noopener noreferrer">{p.label}</a>;
            return null;
          }
          case 'chat':
            return <Chat key={key} style={style} messages={p.messages} />;
        }
      })}
    </>
  );
};

const Compose: React.FC<{ parts: Part[]; labels?: Labels }> = ({ parts, labels = DEFAULT_LABELS }) => (
  <LabelsCtx.Provider value={labels}>
    <div className="blogCx blogCxStack blogCxGap--md" data-reveal>
      <Parts parts={parts} />
    </div>
  </LabelsCtx.Provider>
);

export default Compose;
