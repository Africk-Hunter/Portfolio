// Generates src/styles/portfolio/_blog-material.scss from the blog kit's stylesheet (src/blog-kit/styles/blog.css).
//
// The kit is drawn in a neobrutal material: 3-4px black outlines, hard offset shadows, square-ish corners, and
// buttons that sink into their shadow on hover. The zine is moulded plastic: 2px peat outlines, soft glossy shadows,
// organic corners, and buttons that lift on hover and press on click. Rather than hand-copy ~200 selectors, this
// reads every rule in blog.css and writes a matching override (scoped under .tz-blog, so it wins on specificity) for
// just the material properties. Colour, type and layout are handled by hand in blog.scss.
//
// Run after updating the kit copy:  npm run blog:material

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'src/blog-kit/styles/blog.css');
const OUT = path.join(root, 'src/styles/portfolio/_blog-material.scss');

const css = fs.readFileSync(SRC, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Splits a block of CSS into [prelude, body] pairs at the top level.
function rules(text) {
  const out = [];
  let depth = 0; let start = 0; let open = -1;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (c === '{') { if (depth === 0) open = i; depth += 1; }
    else if (c === '}') {
      depth -= 1;
      if (depth === 0) { out.push([text.slice(start, open).trim(), text.slice(open + 1, i)]); start = i + 1; }
    }
  }
  return out;
}

const decls = (body) => body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
  const k = d.indexOf(':');
  return [d.slice(0, k).trim(), d.slice(k + 1).trim()];
});

const LINE = /var\(--(blog-line|blog-ink|tl-ink)/;
// A hard shadow: positive x/y offset, no blur, in the outline colour (e.g. "4px 4px 0 1px var(--blog-line)").
const HARD = /(^|,)\s*(\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px\s+0(?:px)?(\s+\d+(?:\.\d+)?px)?\s+var\(--(blog-line|blog-ink)/;
const isHover = (sel) => /:hover|:focus-visible/.test(sel);
const isPress = (sel) => /:active|\.active\b|is-active|aria-pressed|\[open\]|:checked|is-on|is-done|--planted/.test(sel);

function material(sel, body) {
  const set = [];
  for (const [prop, value] of decls(body)) {
    if (prop === 'box-shadow') {
      if (HARD.test(value) || /^0 0 0 \d+px var\(--blog-line/.test(value)) {
        if (isHover(sel) && !isPress(sel)) set.push('box-shadow: var(--zb-lift)');
        else if (isPress(sel)) set.push('box-shadow: var(--zb-press)');
        else set.push('box-shadow: var(--moulded)');
      }
    } else if (prop === 'translate' && /box-shadow/.test(body) && (isHover(sel) || isPress(sel)) && /^\d/.test(value) && value !== '0' && value !== '0 0') {
      // neobrutal: sink into the shadow on hover. Zine: lift on hover, press on click.
      set.push(isHover(sel) && !isPress(sel) ? 'translate: 0 -2px' : 'translate: 0 1px');
    } else if (/^border(-(top|right|bottom|left))?$/.test(prop) && LINE.test(value)) {
      const m = value.match(/^(\d+(?:\.\d+)?)px\s+(solid|dashed|dotted)/);
      if (m && Number(m[1]) >= 3) set.push(`${prop}-width: ${Number(m[1]) >= 4 ? 2.5 : 2}px`);
    } else if (/^border(-(top|right|bottom|left))?-width$/.test(prop) && /^[34]px$/.test(value)) {
      set.push(`${prop}: 2px`);
    } else if (prop === 'border-radius' && /^\d+px$/.test(value)) {
      // Larger boxes get the zine's lopsided "bud" corners; small chips keep a soft round.
      const r = Number(value.replace('px', ''));
      if (r >= 8 && r < 40) set.push('border-radius: var(--zb-r)');
      else if (r >= 4 && r < 8) set.push('border-radius: var(--zb-r-s)');
    }
  }
  return set;
}

// Splits a selector list at top-level commas (not the ones inside :is(...) or :where(...)).
function parts(list) {
  const out = []; let depth = 0; let start = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (list[i] === '(') depth += 1;
    else if (list[i] === ')') depth -= 1;
    else if (list[i] === ',' && depth === 0) { out.push(list.slice(start, i).trim()); start = i + 1; }
  }
  out.push(list.slice(start).trim());
  return out.filter((t) => t && !/^(html|:root|body)\b/.test(t) && !t.startsWith('[data-blog-theme'));
}

function walk(text, indent = '') {
  let out = '';
  for (const [prelude, body] of rules(text)) {
    if (prelude.startsWith('@keyframes') || prelude.includes('data-blog-theme')) continue;
    if (prelude.startsWith('@media') || prelude.startsWith('@supports')) {
      const inner = walk(body, `${indent}  `);
      if (inner) out += `${indent}${prelude} {\n${inner}${indent}}\n`;
      continue;
    }
    // Each selector in the list is judged on its own (":hover, :active" lift and press differently).
    for (const sel of parts(prelude)) {
      const set = material(sel, body);
      if (set.length) out += `${indent}.tz-blog ${sel} { ${set.join('; ')}; }\n`;
    }
  }
  return out;
}

const body = walk(css);
fs.writeFileSync(OUT, `// GENERATED by scripts/blog-zine-material.mjs from src/blog-kit/styles/blog.css. Do not edit by hand:
// change the script (or blog.scss) and run \`npm run blog:material\`.
// Swaps the kit's neobrutal material (thick outlines, hard offset shadows, square corners) for the zine's moulded one.
${body}`);
console.log(`wrote ${path.relative(root, OUT)} (${body.split('\n').length - 1} rules)`);
