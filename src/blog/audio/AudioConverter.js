import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { convert, FORMATS, KBPS, prepare, QUALITIES, QUALITY_LABELS, save, zip } from './engine';
import '../../styles/portfolio/audio-converter.scss';

// The audio converter block: a moulded deck whose tank-green screen is the drop target, one row of format keys
// and a quality switch, then a plain list of files.
// Files convert the moment they land, a few at a time, and each result is kept per format and quality, so switching
// back to a format you already made is instant. engine.js only defines things; mediabunny and the encoders load on
// idle after the page is up, so the prerendered HTML holds only this markup.

const ACCEPT = 'audio/*,video/*,.wav,.mp3,.m4a,.aac,.flac,.ogg,.oga,.opus,.webm,.mkv,.mka,.mp4,.mov';

const bytes = (n) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : n < 1e9 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB` : `${(n / 1e9).toFixed(2)} GB`);
const secs = (ms) => (ms < 1000 ? `${(ms / 1000).toFixed(2)} s` : ms < 1e4 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms / 1000)} s`);

let nextId = 0;

// The readout, with its numbers (and their units) picked out in orange. split() with a capture group puts the
// numbers at the odd indexes.
const NUM = /(\d[\d.]*(?:\s?(?:%|KB|MB|GB|S)\b)?)/;
const Readout = ({ text }) => text.split(NUM).map((part, i) => (i % 2 ? <b key={i} className="ac-num">{part}</b> : part));

// The level meter that plays while files convert: segmented LCD bars bouncing at their own speeds, lit from the
// left as the work gets done. Speeds and offsets are fixed per bar so the prerendered HTML matches the client.
const BARS = Array.from({ length: 28 }, (_, i) => ({ '--d': `${(0.42 + ((i * 7) % 9) * 0.07).toFixed(2)}s`, '--o': `${(-((i * 5) % 11) * 0.09).toFixed(2)}s` }));

export default function AudioConverter() {
  const uid = useId();
  const [target, setTarget] = useState('mp3');
  const [quality, setQuality] = useState('standard');
  const [items, setItems] = useState([]); // { id, file }
  const [results, setResults] = useState({}); // `${itemId}|${key}` → { status, progress, blob, name, ms, error, lossySource }
  const [blocked, setBlocked] = useState({}); // formats this browser can't write
  const [dragging, setDragging] = useState(false);
  const [zipping, setZipping] = useState(false);
  const running = useRef(new Map()); // result key → AbortController
  const batch = useRef({ key: '', start: 0, end: 0 });

  const format = FORMATS.find((f) => f.id === target);
  const key = `${target}|${format.lossy ? quality : 'lossless'}`;
  const slots = typeof navigator !== 'undefined' ? Math.min(4, Math.max(2, Math.floor((navigator.hardwareConcurrency || 4) / 2))) : 2;

  // Warm the engine once the page is idle, check which formats this browser can write, and fetch the chosen
  // format's encoder so the first drop starts straight away.
  useEffect(() => {
    let live = true;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 600));
    idle(() => {
      prepare('ogg').catch(() => false).then((ok) => { if (live && !ok) setBlocked((b) => ({ ...b, ogg: true })); });
    });
    return () => { live = false; };
  }, []);
  useEffect(() => { prepare(target).catch(() => {}); }, [target]);
  useEffect(() => { if (blocked[target]) setTarget('mp3'); }, [blocked, target]);

  // Cancel whatever is still running when the block unmounts.
  useEffect(() => () => running.current.forEach((c) => c.abort()), []);

  const patch = useCallback((k, v) => setResults((r) => ({ ...r, [k]: { ...r[k], ...v } })), []);

  // The pump: start conversions for the current format until every slot is busy.
  useEffect(() => {
    const todo = items.filter((it) => !results[`${it.id}|${key}`]);
    if (!todo.length) return;
    let free = slots - running.current.size;
    if (free <= 0) return;
    if (batch.current.key !== key || batch.current.end) batch.current = { key, start: performance.now(), end: 0 };
    const [id, q] = [target, quality];
    const started = {};
    for (const it of todo) {
      if (free-- <= 0) break;
      const k = `${it.id}|${key}`;
      const ctl = new AbortController();
      running.current.set(k, ctl);
      started[k] = { status: 'working', progress: 0 };
      const t0 = performance.now();
      let shown = 0;
      convert(it.file, id, q, {
        signal: ctl.signal,
        onProgress: (p) => { if (p - shown >= 0.02 || p === 1) { shown = p; patch(k, { progress: p }); } },
      }).then((r) => {
        running.current.delete(k);
        patch(k, { status: 'done', progress: 1, ms: performance.now() - t0, ...r });
      }, (err) => {
        running.current.delete(k);
        if (!ctl.signal.aborted) patch(k, { status: 'error', error: err?.message || 'This file couldn’t be converted.' });
      });
    }
    setResults((r) => ({ ...r, ...started }));
  }, [items, results, key, target, quality, slots, patch]);

  const addFiles = (list) => {
    const files = Array.from(list || []).filter((f) => f.size > 0);
    if (!files.length) return;
    setItems((prev) => [...prev, ...files.map((file) => ({ id: ++nextId, file }))]);
  };

  const remove = (id) => {
    running.current.forEach((c, k) => { if (k.startsWith(`${id}|`)) { c.abort(); running.current.delete(k); } });
    setItems((prev) => prev.filter((it) => it.id !== id));
    setResults((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith(`${id}|`))));
  };

  const clear = () => {
    running.current.forEach((c) => c.abort());
    running.current.clear();
    setItems([]);
    setResults({});
  };

  const rows = items.map((it) => ({ it, r: results[`${it.id}|${key}`] || { status: 'queued', progress: 0 } }));
  const done = rows.filter((x) => x.r.status === 'done');
  const failed = rows.filter((x) => x.r.status === 'error').length;
  const busy = rows.length - done.length - failed;
  const level = rows.length ? rows.reduce((s, x) => s + (x.r.progress || 0), 0) / rows.length : 0;
  const lit = Math.floor(level * BARS.length);
  const phase = dragging ? 'drag' : !rows.length ? 'idle' : busy ? 'busy' : 'done';
  if (rows.length && !busy && batch.current.key === key && !batch.current.end) batch.current.end = performance.now();

  const saveAll = async () => {
      setZipping(true);
    try { save(await zip(done.map((x) => ({ name: x.r.name, blob: x.r.blob }))), `converted-${target}.zip`); } finally { setZipping(false); }
  };

  // What the LCD says.
  const screen = (() => {
    if (dragging) return 'LET GO TO CONVERT';
    if (!rows.length) return 'DROP AUDIO OR VIDEO';
    if (busy) return `CONVERTING ${Math.round(level * 100)}%`;
    const inSize = done.reduce((s, x) => s + x.it.file.size, 0);
    const outSize = done.reduce((s, x) => s + x.r.blob.size, 0);
    const ms = batch.current.end - batch.current.start;
    if (!done.length) return `${failed} FAILED`;
    return `${bytes(inSize)} > ${bytes(outSize)}${ms > 0 ? ` IN ${secs(ms).toUpperCase()}` : ''}${failed ? `, ${failed} FAILED` : ''}`;
  })();

  const lossyToLossless = !format.lossy && done.some((x) => x.r.lossySource);

  const onDrop = (e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); };

  const sub = dragging || busy ? '' : rows.length ? 'Drop more, or click to choose' : 'or click to choose files';

  return (
    <div
      className="ac"
      // The drag state is an attribute, not a class: the blog's reveal adds `revealed` to this element's class list,
      // and a changing className would make React overwrite it and hide the deck.
      data-drag={dragging || undefined}
      data-reveal
      onDragOver={(e) => { if (Array.from(e.dataTransfer.types).includes('Files')) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
      onDrop={onDrop}
    >
      {/* The screen is the drop target: click it to choose files, or drop them on it. */}
      <label className={`ac-screen${busy ? ' is-busy' : ''}`}>
        <input
          type="file"
          multiple
          accept={ACCEPT}
          className="ac-file"
          aria-label="Choose audio or video files"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
        />
        {/* keyed by phase, so the readout flickers on like an LCD each time it changes state */}
        <span key={phase} className="ac-screen-main" aria-hidden="true"><Readout text={screen} /><i className="ac-cursor" /></span>
        <span className="ac-meter" aria-hidden="true">
          {BARS.map((style, i) => <i key={i} style={style} className={busy && i < lit ? 'is-lit' : busy && i === lit ? 'is-head' : undefined} />)}
        </span>
        {sub && <span className="ac-screen-sub" aria-hidden="true">{sub}</span>}
      </label>
      <p className="ac-sr" role="status" aria-live="polite">{rows.length ? screen : ''}</p>

      <div className="ac-controls">
        <fieldset className="ac-keys">
          <legend className="ac-sr">Convert to</legend>
          {FORMATS.map((f) => (
            <label key={f.id} className={`ac-key${blocked[f.id] ? ' is-off' : ''}`} title={blocked[f.id] ? `This browser can’t write ${f.label}` : f.note}>
              <input type="radio" name={`${uid}-to`} value={f.id} checked={target === f.id} disabled={!!blocked[f.id]} onChange={() => setTarget(f.id)} />
              {f.label}
            </label>
          ))}
        </fieldset>

        <fieldset className="ac-switch" disabled={!format.lossy} hidden={!format.lossy}>
          <legend className="ac-sr">Quality</legend>
          {QUALITIES.map((q, i) => (
            <label key={q} title={format.lossy ? `${KBPS[target][i]} kbps` : undefined}>
              <input type="radio" name={`${uid}-q`} value={q} checked={quality === q} onChange={() => setQuality(q)} />
              {QUALITY_LABELS[q]}
            </label>
          ))}
        </fieldset>
      </div>

      {rows.length > 0 && (
        <>
          <ol className="ac-list" aria-label="Files">
            {rows.map(({ it, r }) => (
              <li key={it.id} className={`ac-row is-${r.status}`} style={{ '--p': r.progress || 0 }}>
                <span className="ac-name" title={it.file.name}>{it.file.name}</span>
                <span className="ac-size">
                  {r.status === 'error' ? <em>{r.error}</em> : r.status === 'done' ? bytes(r.blob.size) : `${Math.round((r.progress || 0) * 100)}%`}
                </span>
                {r.status === 'done'
                  ? <button type="button" className="ac-save" onClick={() => save(r.blob, r.name)} aria-label={`Download ${r.name}`}>Download</button>
                  : <span />}
                <button type="button" className="ac-x" onClick={() => remove(it.id)} aria-label={`Remove ${it.file.name}`}>
                  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                </button>
              </li>
            ))}
          </ol>
          <div className="ac-foot">
            {lossyToLossless && <p className="ac-hint">These started as lossy files, so the {format.label} is bigger but won’t sound any better.</p>}
            <button type="button" className="ac-clear" onClick={clear}>Clear</button>
            {done.length > 1 && (
              <button type="button" className="ac-btn" onClick={saveAll} disabled={zipping}>
                {zipping ? 'Packing…' : `Download all ${done.length} (.zip)`}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
