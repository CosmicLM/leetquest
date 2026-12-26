// Draws one recorded step of the learner's own code. Values come from runner.py's pack().
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAIRS = [['left', 'right'], ['lo', 'hi'], ['low', 'high'], ['l', 'r'], ['i', 'j']];
const text = (v) => (v.k === 'v' && /^['"].*['"]$/.test(v.v) ? v.v.slice(1, -1) : null);

export function fmt(v) {
  if (!v) return '?';
  if (v.k === 'v' || v.k === 'n') return String(v.v);
  if (v.k === 'node') return 'node';
  if (v.k === 'dict') return `{${v.items.map(([a, b]) => `${fmt(a)}: ${fmt(b)}`).join(', ')}}`;
  if (v.k === 'set') return v.items.length ? `{${v.items.map(fmt).join(', ')}}` : 'empty';
  return `[${v.items.map(fmt).join(', ')}]`;
}
const isPairs = (v) => v?.k === 'list' && v.items.length > 0 && v.items.every((p) => p.k === 'list' && p.items.length === 2 && p.items.every((n) => n.k === 'n'));

/** Which names point at places in this list or word right now. */
export function pointersOn(vars, name, problem, study) {
  const v = vars[name], { view } = problem, num = (n) => (vars[n]?.k === 'n' && Number.isInteger(vars[n].v) ? vars[n].v : null);
  if (v.k !== 'list' && text(v) === null) return [];
  const size = v.k === 'list' ? v.items.length : text(v).length, wanted = [...(study.index?.[name] || [])];
  if (view.band && name === problem.args.split(',')[0].trim()) PAIRS.forEach((p) => { if (p.every((n) => num(n) !== null)) wanted.push(...p); });
  return [...new Set(wanted)].filter((n) => num(n) !== null && num(n) >= 0 && num(n) <= size).map((n) => ({ name: n, at: num(n) }));
}

export function draw(step, prev, problem, study) {
  const { view } = problem;
  const vars = step.vars;
  const names = Object.keys(vars).filter((n) => n[0] !== '_');
  const args = problem.args.split(',').map((a) => a.trim());
  const used = new Set();
  const out = [];
  const changed = (n) => prev && JSON.stringify(prev.vars[n]) !== JSON.stringify(vars[n]);
  const panel = (name, body, cls = '') => `<section class="var ${cls} ${changed(name) ? 'changed' : ''}"><h4>${esc(name)}</h4>${body}</section>`;
  const num = (n) => (vars[n]?.k === 'n' && Number.isInteger(vars[n].v) ? vars[n].v : null);

  // --- special pictures first
  if (view.bar && num(view.bar) !== null) {
    const most = Math.max(1, num(view.bar), Number(study.first?.vars[view.bar]?.v) || 1);
    out.push(panel(view.bar, `<div class="shrink"><i style="width:${(100 * num(view.bar)) / most}%"></i><b>${num(view.bar).toLocaleString('en')}</b></div>`));
    used.add(view.bar);
  }
  if (view.graph && vars.graph?.k === 'dict') { out.push(graph(vars, view, args)); used.add('graph'); const spots = new Set(vars.graph.items.map(([k]) => text(k))); names.filter((n) => spots.has(text(vars[n]))).forEach((n) => used.add(n)); }
  if (step.nodes) { out.push(chain(step.nodes, vars)); names.filter((n) => vars[n].k === 'node').forEach((n) => used.add(n)); }
  if (view.grid && vars[view.grid]?.k === 'list') {
    const rows = vars[view.grid].items, r = num('r'), c = num('c');
    out.push(panel(view.grid, `<div class="map" style="--n:${rows[0]?.items.length || 1}">${rows.map((row, i) => row.items.map((x, j) => `<b class="${x.v ? 'land' : ''} ${i === r && j === c ? 'on' : ''}">${esc(fmt(x))}</b>`).join('')).join('')}</div>`)); used.add(view.grid);
  }
  if (view.trie && vars[view.trie]?.k === 'dict') {
    const here = {};
    names.forEach((n) => { if (n !== view.trie && vars[n].k === 'dict') { (here[vars[n].id] ||= []).push(n); used.add(n); } });
    const grow = (d, label) => ({ label, tag: here[d.id]?.join(' '), end: d.items.some(([k]) => k.v === "'end'"), kids: d.items.filter(([, c]) => c.k === 'dict').map(([k, c]) => grow(c, text(k) ?? fmt(k))) });
    out.push(panel(view.trie, tree([grow(vars[view.trie], '•')]))); used.add(view.trie);
  }
  if (view.forest && vars[view.forest]?.k === 'list' && vars[view.forest].items.every((x) => x.k === 'n')) {
    const up = vars[view.forest].items.map((x) => x.v);
    const tags = {};
    names.forEach((n) => { if (n !== 'groups' && n !== 'n' && num(n) !== null && num(n) >= 0 && num(n) < up.length) { (tags[num(n)] ||= []).push(n); used.add(n); } });
    const seen = new Set();
    const grow = (i) => { seen.add(i); return { label: i, tag: tags[i]?.join(' '), kids: up.map((p, k) => (p === i && k !== i && !seen.has(k) ? grow(k) : null)).filter(Boolean) }; };
    const roots = up.map((p, i) => (p === i ? grow(i) : null)).filter(Boolean);
    up.forEach((_, i) => { if (!seen.has(i)) roots.push(grow(i)); });
    out.push(panel(view.forest, tree(roots))); used.add(view.forest);
  }

  // --- lists, strings, tables
  for (const name of names) {
    const v = vars[name];
    if (used.has(name)) continue;
    const letters = text(v);
    const pointers = pointersOn(vars, name, problem, study);
    if (v.k === 'list' || v.k === 'deque' || (letters !== null && pointers.length)) {
      used.add(name);
      if (view.timeline && isPairs(v)) { out.push(panel(name, timeline(v, vars, study))); continue; }
      if (study.heaps?.includes(name)) { out.push(panel(name, v.items.length ? heap(v) : '<p class="none">empty</p>', 'half')); continue; }
      const items = letters !== null ? [...letters].map((c) => ({ k: 'v', v: c })) : v.items;
      if (!items.length && !pointers.length) { out.push(panel(name, '<p class="none">empty</p>', 'half')); continue; }
      out.push(panel(name, cells(name, items, pointers, letters !== null), items.length < 4 && !pointers.length ? 'half' : ''));
      pointers.forEach((p) => used.add(p.name));
    } else if (v.k === 'dict') {
      used.add(name);
      out.push(panel(name, v.items.length ? `<div class="table">${v.items.map(([a, b]) => `<div data-key="${esc(name + fmt(a))}"><b>${esc(text(a) ?? fmt(a))}</b><span>${esc(fmt(b))}</span></div>`).join('')}</div>` : '<p class="none">empty</p>', v.items.length < 5 ? 'half' : ''));
    } else if (v.k === 'set') {
      used.add(name);
      out.push(panel(name, v.items.length ? `<div class="chips">${v.items.map((x) => `<b>${esc(text(x) ?? fmt(x))}</b>`).join('')}</div>` : '<p class="none">empty</p>', 'half'));
    }
  }
  if (view.bits) names.filter((n) => num(n) !== null && num(n) >= 0 && num(n) < 256).forEach((n) => { used.add(n); out.push(panel(n, bits(num(n)))); });

  const rest = names.filter((n) => !used.has(n));
  const scalars = rest.length ? `<div class="scalars">${rest.map((n) => `<span class="${changed(n) ? 'changed' : ''}"><i>${esc(n)}</i>${esc(fmt(vars[n]))}</span>`).join('')}</div>` : '';
  return out.join('') + scalars;

  function cells(name, items, pointers) {
    const pair = view.band && name === args[0] && PAIRS.find((p) => p.every((n) => num(n) !== null));
    const inside = (i) => !pair || (i >= num(pair[0]) && (pair[0] === 'lo' || pair[0] === 'low' ? i <= num(pair[1]) : i <= num(pair[1])));
    if (items.some((x) => (x.k === 'list' || x.k === 'dict') && fmt(x).length > 3)) return `<div class="chips plain">${items.map((x) => `<b>${esc(fmt(x))}</b>`).join('')}</div>`;
    const width = Math.max(items.length, ...pointers.map((p) => p.at + 1));
    const tall = view.bars === name && items.every((x) => x.k === 'n');
    const top = tall ? Math.max(...items.map((x) => x.v)) : 0;
    const low = tall ? Math.min(...items.map((x) => x.v)) : 0;
    const waiting = tall && vars.stack?.k === 'list' ? vars.stack.items.map((x) => x.v) : [];
    return `<div class="cells ${tall ? 'tall' : ''}" style="--n:${width}">${Array.from({ length: width }, (_, i) => {
      const x = items[i];
      const at = pointers.filter((p) => p.at === i);
      const style = tall && x ? ` style="height:${34 + (54 * (x.v - low)) / Math.max(1, top - low)}px"` : '';
      return `<div class="slot" data-cell="${esc(name)}:${i}"><b class="cell ${x ? '' : 'ghost'} ${inside(i) ? '' : 'out'} ${at.length ? 'on' : ''} ${waiting.includes(i) ? 'waiting' : ''}"${style}>${x ? esc(text(x) ?? fmt(x)) : ''}</b><small>${i}</small><div class="ptrs">${at.map((p) => `<em data-key="p-${esc(name)}-${esc(p.name)}">${esc(p.name)}</em>`).join('')}</div></div>`;
    }).join('')}</div>`;
  }
}

// Places for a graph without its own drawing: each move away from the first dot is one column.
function spread(g) {
  const next = new Map(g), column = new Map(), columns = [];
  for (const [first] of g) for (let level = column.has(first) ? [] : [first], c = columns.length ? columns.length : 0; level.length; c++) {
    level.forEach((k) => column.set(k, c)); (columns[c] ||= []).push(...level);
    level = [...new Set(level.flatMap((k) => next.get(k)))].filter((k) => next.has(k) && !column.has(k));
  }
  return Object.fromEntries(columns.flatMap((col, c) => col.map((k, i) => [k, [columns.length === 1 ? 50 : 10 + (80 * c) / (columns.length - 1), col.length === 1 ? 50 : 15 + (70 * i) / (col.length - 1)]])));
}
function graph(vars, view, args) {
  const g = vars.graph.items.map(([k, to]) => [text(k), to.items.map(text)]);
  const pos = view.graph === true ? spread(g) : view.graph;
  const known = new Set(g.map(([k]) => k));
  const listOf = (v) => (!v ? [] : v.k === 'dict' ? v.items.map(([k]) => text(k)) : v.items?.map(text) || []);
  const done = new Set([...listOf(vars.dist), ...listOf(vars.seen), ...listOf(vars.order), ...listOf(vars.visited)]);
  const queued = new Set(Object.values(vars).filter((v) => v.k === 'deque').flatMap(listOf));
  const tags = {};
  Object.entries(vars).forEach(([n, v]) => { const t = text(v); if (t !== null && known.has(t)) (tags[t] ||= []).push(n); });
  const P = (k) => [pos[k][0] * 3.2, pos[k][1] * 1.5 + 12];
  const edges = g.flatMap(([a, to]) => to.map((b) => {
    const [x1, y1] = P(a), [x2, y2] = P(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const bend = g.some(([k, t]) => k === b && t.includes(a)) ? 14 : 0;
    const mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
    return `<path d="M${x1 + ux * 17} ${y1 + uy * 17}Q${mx} ${my} ${x2 - ux * 20} ${y2 - uy * 20}" marker-end="url(#tip)"/>`;
  })).join('');
  const nodes = [...known].map((k) => {
    const [x, y] = P(k);
    const mine = (tags[k] || []).filter((n) => !args.includes(n)), given = (tags[k] || []).filter((n) => args.includes(n));
    return `<g class="gn ${done.has(k) ? 'done' : ''} ${queued.has(k) ? 'queued' : ''} ${mine.length ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 5}">${esc(k)}</text><text class="tag" x="${x}" y="${y + 29}">${esc([...mine, ...given].join(' '))}</text></g>`;
  }).join('');
  return `<section class="var"><svg class="pic" viewBox="0 0 320 178">${TIP}<g class="edges">${edges}</g>${nodes}</svg></section>`;
}
const TIP = '<defs><marker id="tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill="#8fa3b8"/></marker></defs>';

function chain(nodes, vars) {
  const gap = nodes.length > 4 ? 56 : 76, x = (i) => 28 + i * gap, y = 62;
  const at = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
  const tags = {};
  Object.entries(vars).forEach(([n, v]) => { if (v.k === 'node') (tags[v.id] ||= []).push(n); });
  const links = nodes.map((n, i) => {
    const j = at[n.next];
    if (j === undefined) return '';
    if (j === i) return `<path d="M${x(i) - 8} ${y - 16}C${x(i) - 24} ${y - 50} ${x(i) + 24} ${y - 50} ${x(i) + 8} ${y - 19}" marker-end="url(#tip)"/>`;
    const s = Math.sign(j - i);
    if (Math.abs(j - i) === 1) return `<path d="M${x(i) + s * 18} ${y - s * 5}L${x(j) - s * 21} ${y - s * 5}" marker-end="url(#tip)" class="${s < 0 ? 'back' : ''}"/>`;
    return `<path d="M${x(i)} ${y - 18}Q${(x(i) + x(j)) / 2} ${y - 66} ${x(j)} ${y - 21}" marker-end="url(#tip)" class="${s < 0 ? 'back' : ''}"/>`;
  }).join('');
  const dots = nodes.map((n, i) => `<g class="gn ${tags[n.id] ? 'on' : ''}"><circle cx="${x(i)}" cy="${y}" r="16"/><text x="${x(i)}" y="${y + 5}">${esc(n.val)}</text>${(tags[n.id] || []).map((t, k) => `<text class="tag" x="${x(i)}" y="${y + 32 + k * 14}">${esc(t)}</text>`).join('')}</g>`).join('');
  return `<section class="var"><svg class="pic" viewBox="0 0 ${Math.max(230, 56 + (nodes.length - 1) * gap)} 142">${TIP}<g class="edges">${links}</g>${dots}</svg></section>`;
}

function tree(roots) {
  let next = 0, deepest = 0;
  const all = [], lines = [];
  const place = (n, depth) => {
    deepest = Math.max(deepest, depth);
    n.kids.forEach((k) => place(k, depth + 1));
    n.x = n.kids.length ? (n.kids[0].x + n.kids.at(-1).x) / 2 : next++;
    n.y = depth;
    all.push(n);
    n.kids.forEach((k) => lines.push([n, k]));
  };
  roots.forEach((r) => place(r, 0));
  const w = Math.max(230, next * 58), dy = deepest > 3 ? 40 : 50, off = (w - (next - 1) * 58) / 2;
  const X = (n) => off + n.x * 58, Y = (n) => 20 + n.y * dy;
  return `<svg class="pic" viewBox="0 0 ${w} ${40 + deepest * dy}"><g class="edges">${lines.map(([a, b]) => `<path d="M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}"/>`).join('')}</g>${all.map((n) => `<g class="gn ${n.tag ? 'on' : ''} ${n.end ? 'end' : ''}"><circle cx="${X(n)}" cy="${Y(n)}" r="14"/><text x="${X(n)}" y="${Y(n) + 5}">${esc(n.label)}</text>${n.tag ? `<text class="tag side" x="${X(n) + 18}" y="${Y(n) + 4}">${esc(n.tag)}</text>` : ''}</g>`).join('')}</svg>`;
}
const heap = (v) => { const grow = (i) => ({ label: fmt(v.items[i]), end: i === 0, kids: [2 * i + 1, 2 * i + 2].filter((k) => k < v.items.length).map(grow) }); return tree([grow(0)]); };

function timeline(v, vars, study) {
  const args = Object.values(study.first?.vars || {}).filter(isPairs);
  const end = Math.max(...[v, ...args].flatMap((l) => l.items.map((p) => p.items[1].v)));
  const now = vars.start?.k === 'n' && vars.end?.k === 'n' ? [vars.start.v, vars.end.v] : null;
  return `<div class="line">${v.items.map((p) => { const [a, b] = p.items.map((n) => n.v); return `<div class="lane"><i class="${now && now[0] === a && now[1] === b ? 'on' : ''}" style="left:${(100 * a) / end}%;width:${(100 * (b - a)) / end}%">${a}–${b}</i></div>`; }).join('')}</div>`;
}
const bits = (n) => { const w = n > 15 ? 8 : 4; return `<div class="bits">${n.toString(2).padStart(w, '0').split('').map((b) => `<i class="${b === '1' ? 'on' : ''}">${b}</i>`).join('')}<b>= ${n}</b></div>`; };

/** Swap in new HTML, then let everything with the same data-key glide from its old place. */
export function glide(host, html) {
  const old = new Map([...host.querySelectorAll('[data-key]')].map((el) => [el.dataset.key, el.getBoundingClientRect()]));
  host.innerHTML = html;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  host.querySelectorAll('[data-key]').forEach((el) => {
    const a = old.get(el.dataset.key);
    if (!a) return;
    const b = el.getBoundingClientRect();
    if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  });
}

const WORDS = /(#.*$)|('[^']*'|"[^"]*")|\b(def|return|for|in|while|if|elif|else|not|and|or|is|del|lambda|break|continue|pass|nonlocal)\b|\b(True|False|None|\d+)\b|\b([A-Za-z_]\w*)(?=\()/gm;
export const paint = (code) => {
  let html = '', at = 0;
  for (const m of code.matchAll(WORDS)) {
    html += esc(code.slice(at, m.index)) + `<span class="${['', 'c-note', 'c-text', 'c-word', 'c-num', 'c-call'][m.slice(1).findIndex((g) => g !== undefined) + 1]}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return html + esc(code.slice(at));
};
