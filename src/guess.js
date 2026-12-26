// "What happens next?" Finds good moments in a recorded run to stop and let the learner guess.
import { pointersOn, fmt } from './draw.js';
const int = (v) => (v?.k === 'n' && Number.isInteger(v.v) ? v.v : null);

export function moments(steps, lines, problem, study) {
  const out = [];
  for (let i = 1; i < steps.length - 1; i++) {
    const s = steps[i], n = steps[i + 1], line = (lines[s.line - 1] || '').replace(/#.*$/, '').trim();
    if (s.ret !== undefined || n.ret !== undefined || s.fn !== n.fn || s.depth !== n.depth) continue;
    const ask = /^(if|while|elif)\b(.*):$/.exec(line);
    if (ask) {
      let body = s.line; while (body < lines.length && !lines[body].replace(/#.*$/, '').trim()) body++;
      if (ask[2].trim() === 'True') continue;
      const yes = n.line === body + 1;
      out.push({ at: i, line: s.line, type: 'yes', text: 'Is this true right now?', code: ask[2].trim(), options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', why: yes ? 'So the line below it runs.' : ask[1] === 'while' ? 'So the loop ends.' : 'So the line below it is skipped.' });
      continue;
    }
    if (/^for\b/.test(line)) continue;
    const more = other(s, n);
    if (more) { out.push({ at: i, line: s.line, ...more }); continue; }
    const moved = Object.keys(n.vars).filter((k) => k[0] !== '_' && int(n.vars[k]) !== null && int(s.vars[k]) !== n.vars[k].v);
    if (moved.length !== 1) continue;
    const name = moved[0], answer = n.vars[name].v, was = int(s.vars[name]);
    const list = Object.keys(n.vars).find((l) => n.vars[l].k === 'list' && n.vars[l].items.length > 2 && answer < n.vars[l].items.length && [s, n].every((x) => pointersOn(x.vars, l, problem, study).some((p) => p.name === name)));
    if (list) out.push({ at: i, line: s.line, type: 'tap', text: `Where does ${name} go? Tap the box.`, list, name, answer, why: `${name} goes to place ${answer}.` });
    else {
      const near = [was, answer + 1, answer - 1, ...Object.values(s.vars).map(int)].filter((v) => v !== null && v !== answer);
      const options = [answer, ...new Set(near)].slice(0, 3).sort((a, b) => a - b).map(String);
      out.push({ at: i, line: s.line, type: 'value', text: `What will ${name} be after this line?`, options, answer: String(answer), why: was === null ? `${name} is ${answer} now.` : `${name} was ${was}, and now it is ${answer}.` });
    }
  }
  return out;
}

const three = (answer, others) => [answer, ...new Set(others.filter((o) => o !== answer))].slice(0, 3).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const around = (v) => (int(v) === null ? [] : [String(v.v + 1), String(v.v - 1)]);
const show = (v) => fmt(v).replace(/^'(.*)'$/, '$1');

/** A list that got one longer, a table with one new value, or a name that moved to another dot. */
function other(s, n) {
  for (const k of Object.keys(n.vars)) {
    const a = s.vars[k], b = n.vars[k];
    if (k[0] === '_' || !a || a.k !== b.k || JSON.stringify(a) === JSON.stringify(b)) continue;
    if ((b.k === 'list' || b.k === 'deque') && b.items.length === a.items.length + 1 && a.items.every((x, i) => JSON.stringify(x) === JSON.stringify(b.items[i]))) {
      const last = b.items.at(-1), answer = show(last);
      const near = last.k === 'list' ? ['[]', ...a.items.map(show), show({ ...last, items: last.items.slice(0, -1) }), show(b)] : [...a.items.map(show), ...around(last), ...Object.values(s.vars).filter((v) => v.k === last.k).map(show)];
      const options = three(answer, near);
      if (options.length > 1 && answer.length < 16) return { type: 'value', text: `What does this line add to ${k}?`, options, answer, why: `${answer} goes to the end of ${k}.` };
    }
    if (b.k === 'dict' && b.items.length >= a.items.length) {
      const old = new Map(a.items.map(([x, v]) => [fmt(x), fmt(v)])), diff = b.items.filter(([x, v]) => old.get(fmt(x)) !== fmt(v));
      if (diff.length === 1 && int(diff[0][1]) !== null) {
        const key = show(diff[0][0]), answer = String(diff[0][1].v), was = old.get(fmt(diff[0][0]));
        return { type: 'value', text: `Look at ${key} in the table ${k}. What is next to it after this line?`, options: three(answer, [...(was === undefined ? [] : [was]), ...around(diff[0][1])]), answer, why: `${k} now has ${answer} next to ${key}.` };
      }
    }
    if (b.k === 'node' && a.id !== b.id) {
      const val = (id) => n.nodes.find((x) => x.id === id)?.val, answer = val(b.id), all = n.nodes.map((x) => x.val);
      if (answer !== undefined && new Set(all).size === all.length && all.length > 1) return { type: 'value', text: `On which dot is ${k} after this line?`, options: three(answer, [val(a.id), ...all].filter((x) => x !== undefined)), answer, why: `${k} is on ${answer} now.` };
    }
  }
  return null;
}

/** Up to three moments, of different kinds and from different lines, in the order they happen. */
export function questions(steps, lines, problem, study, random = Math.random) {
  const pool = moments(steps, lines, problem, study).map((m) => ({ m, r: random() })).sort((a, b) => a.r - b.r).map((x) => x.m), picked = [];
  const fits = (m) => picked.every((p) => p.line !== m.line && Math.abs(p.at - m.at) > 1);
  for (const type of ['tap', 'yes', 'value']) { const m = pool.find((x) => x.type === type && fits(x)); if (m) picked.push(m); }
  for (const m of pool) if (picked.length < 3 && fits(m)) picked.push(m);
  return picked.sort((a, b) => a.at - b.at);
}
