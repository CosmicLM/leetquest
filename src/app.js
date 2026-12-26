import { lessons, sceneById } from './content.js';
import { checks } from './checks.js';
import { words } from './words.js';
import { simple, nick } from './simple.js';
import { basics } from './basics.js';
import { stories, explain, meaning } from './stories.js';
import { problemById, extrasOf, plain, toPython, solution } from './problems.js';
import { piecesIn, pieceById } from './py.js';
import { leetOf } from './leet.js';
import { questions } from './guess.js';
import { cards } from './spot.js';
import { icon } from './icons.js';
import { esc, draw, glide, paint } from './draw.js';
import { warmUp, runPython } from './runner.js';
import { big, blind } from './big.js';
import * as store from './store.js';

const app = document.getElementById('app');
const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]));
const MEDIA = 7; // raise when clips are rendered again
const PACKAGED = location.hostname === 'appassets.androidplatform.net'; // running inside the Android app
const clipUrl = (id, n) => `public/media/${sceneById[id]}Step${n}.mp4?v=${MEDIA}`;
const media = Promise.all(['captions', 'crops'].map((f) => fetch(`public/media/${f}.json`).then((r) => r.json()).catch(() => ({}))));
const STAGE = {
  learn: { name: 'Watch', what: 'See the pattern move' },
  build: { name: 'Build', what: 'Drag the blocks into place' },
  fill: { name: 'Fill', what: 'Type the missing pieces' },
  write: { name: 'Write', what: 'Write it all yourself' },
};
const $ = (sel, root = app) => root.querySelector(sel);
const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mixed = (list) => { let a; do a = shuffle(list); while (list.length > 1 && a.every((x, i) => x === list[i])); return a; };
// Safari on an iPhone or iPad, not opened from the Home Screen yet.
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const onHomeScreen = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const buzz = (ms) => navigator.vibrate?.(ms);
const SVG = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { close: SVG('M6 6l12 12M18 6 6 18'), check: SVG('M5 12.5l4.5 4.5L19 7.5'), play: SVG('M8 5.5v13l10-6.5z'), pause: SVG('M8.5 6v12M15.5 6v12'), back: SVG('M14.5 6l-6 6 6 6'), next: SVG('M9.5 6l6 6-6 6'), again: SVG('M5 12a7 7 0 1 0 2.2-5.1M5 4.5v4h4'), gear: SVG('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.500v5'), flame: SVG('M12 3c1 4 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 11 8 10 8.500 8c1.500 1 2 2 2 3.500C12 10 12.500 6 12 3z') };

// ---------- navigation: the address holds the screen, so Back and refresh just work
let leave = [];      // clean-up for the current screen
let keys = null;     // key handler for the current screen
const onLeave = (fn) => leave.push(fn);
export const go = (path, { replace = false } = {}) => { if (replace) { history.replaceState(null, '', `#/${path}`); route(); } else if (location.hash === `#/${path}`) route(); else location.hash = `#/${path}`; };
function route() {
  leave.forEach((fn) => fn()); leave = []; keys = null;
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [screen, id, step] = path.split('/');
  const d = new URLSearchParams(query).get('d');
  const day = d === null ? null : Number(d);
  const known = lessonById[id];
  if (screen === 'basics') basicsScreen(Math.min(basics.length - 1, Math.max(0, Number(id) || 0)), day);
  else if (screen === 'lesson' && known) lessonScreen(id);
  else if (screen === 'learn' && known) learnScreen(id, Math.min(6, Math.max(0, Number(step) || 0)), day);
  else if (['build', 'fill', 'write'].includes(screen) && problemById[id]) {
    // New Python comes first, one small card each.
    if (store.state.mode !== 'practice' && missingPieces(id).length) piecesScreen(id, screen, day);
    else ({ build: buildScreen, fill: fillScreen, write: writeScreen })[screen](id, day);
  }
  else if (screen === 'leet' && known) leetScreen(id, Number(step) || 0);
  else if (screen === 'spot') spotScreen(day);
  else if (screen === 'practice') {
    // The address holds only a number, so it does not give the pattern away.
    const key = Object.keys(problemById)[id === undefined ? -1 : Number(id)];
    if (key) writeScreen(key, day, true); else go(`practice/${numberOf(store.openPractice())}`, { replace: true });
  }
  else if (screen === 'mode') modeScreen();
  else if (screen === 'settings') settingsScreen();
  else if (screen === 'code') codeScreen();
  else home();
}
addEventListener('hashchange', route);
// Tap a dotted word to read what it means.
document.addEventListener('click', (e) => {
  $('.meaning')?.remove();
  const w = e.target.closest?.('.word, .chip'); if (!w) return;
  $('video')?.pause();
  const b = document.createElement('div'); b.className = 'meaning'; b.setAttribute('role', 'status');
  b.innerHTML = w.dataset.p ? `<b>${esc(pieceById[w.dataset.p].title)}</b>${pieceById[w.dataset.p].text.map(esc).join('<br>')}<pre>${esc(pieceById[w.dataset.p].code.join('\n'))}</pre>` : `<b>${esc(w.textContent)}</b>${esc(meaning(w.dataset.w))}`; app.append(b);
  const r = w.getBoundingClientRect(), a = app.getBoundingClientRect(), h = b.offsetHeight;
  b.style.top = `${r.bottom + h + 46 < a.bottom ? r.bottom - a.top + 34 : r.top - a.top - h - 8}px`;
});
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) { if (!(e.key === 'Enter' && (e.ctrlKey || e.metaKey))) return; }
  if (e.key === 'Escape') { e.preventDefault(); if ($('.sheet')) closeSheet(); else $('.top .shut')?.click(); return; }
  const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range';
  if (typing) { if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); $('footer .main')?.click(); } return; }
  if (keys?.(e)) return;
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const main = $('.sheet .main:not(:disabled)') || $('footer .main:not(:disabled)'); if (main) { e.preventDefault(); main.click(); } }
});
const suffix = (day) => (day === null ? '' : `?d=${day}`);
const numberOf = (key) => Object.keys(problemById).indexOf(key);
const nameOf = (item) => (item.stage === 'practice' ? 'problem' : item.stage === 'spot' ? 'find the pattern' : item.stage === 'basics' ? 'start here' : STAGE[item.stage].name.toLowerCase());
const pathFor = (item, i) => (item.stage === 'practice' ? `practice/${numberOf(item.key)}?d=${i}` : item.stage === 'basics' ? `basics/0?d=${i}` : item.stage === 'spot' ? `spot?d=${i}` : `${item.stage}/${item.key || item.id}${item.stage === 'learn' ? '/0' : ''}?d=${i}`);

function page({ progress, title = '', body, footer = '', exit = '', cls = '' }) {
  app.className = `page ${cls}`;
  app.innerHTML = `<header class="top"><button class="shut" aria-label="Close">${I.close}</button>${progress === undefined ? `<strong>${esc(title)}</strong>` : `<div class="bar" role="progressbar" aria-valuenow="${Math.round(progress * 100)}"><i style="width:${progress * 100}%"></i></div>`}</header><main>${body}</main>${footer ? `<footer>${footer}</footer>` : ''}`;
  $('.top .shut').onclick = () => go(exit);
  app.scrollTop = 0;
}

// ---------- home
const ring = (id, size = 68) => {
  const r = 30, c = 2 * Math.PI * r, part = c / 4, done = store.STAGES.map((s) => store.stageDone(id, s));
  return `<svg class="ring" viewBox="0 0 68 68" width="${size}" height="${size}">${done.map((ok, i) => `<circle cx="34" cy="34" r="${r}" class="${ok ? 'ok' : ''}" stroke-dasharray="${part - 7} ${c - part + 7}" stroke-dashoffset="${-(i * part) - 3.5}"/>`).join('')}</svg>`;
};
/** First question of the app, and later in Settings: be taught, or only practise. */
function modeScreen() {
  const now = store.state.mode;
  page({ title: now ? 'How do you want to train?' : '', exit: 'settings', cls: `welcome ${now ? '' : 'first'}`, body: `
    ${now ? '' : '<h1>How do you want to train?</h1>'}
    ${APPLE && !onHomeScreen && !now ? PHONE_NOTE : ''}
    <button class="choice ${now === 'learn' ? 'on' : ''}" data-m="learn"><b>Teach me</b><span>I am new to this, or I want to see how each pattern works.</span><small>Clips, blocks to drag, small steps</small></button>
    <button class="choice ${now === 'practice' ? 'on' : ''}" data-m="practice"><b>Only practice</b><span>I can write Python. Give me problems and do not tell me the pattern.</span><small>Mixed problems, no lessons, slow code fails</small></button>
    <p class="under">You can change this at any time in Settings. Your progress stays.</p>${now ? '' : '<button class="quiet link" id="havecode">I have a save code</button>'}` });
  $$('.choice').forEach((b) => { b.onclick = () => { store.setMode(b.dataset.m); go('', { replace: true }); }; });
  if (!now) $('#havecode').onclick = () => go('code');
}
const PHONE_NOTE = '<div class="note phone"><b>Do this first</b>Tap Share, then “Add to Home Screen”, and open the app from there. In Safari, an iPhone can delete your progress if you stay away for a week.</div>';
function home() {
  if (!store.state.mode) return modeScreen();
  const solo = store.state.mode === 'practice';
  const plan = store.daily(), left = plan.items.findIndex((i) => !i.done), rest = store.isRest(), lv = store.level(), days = store.streak(), here = store.currentLesson(), real = store.nextLeet();
  const todo = plan.items.map((it, i) => it.stage === 'practice' ? `<li class="${it.done ? 'done' : i === left ? 'now' : ''}"><span class="pip">${it.done ? I.check : i + 1}</span><div><b>${it.done ? esc(lessonById[it.id].title) : `Problem ${i + 1}`}</b><small>${it.done ? 'Solved' : it.review ? 'A pattern you have met before' : 'Which pattern is it?'}</small></div></li>` : `<li class="${it.done ? 'done' : i === left ? 'now' : ''}"><span class="pip">${it.done ? I.check : it.stage === 'spot' ? '?' : it.stage === 'basics' ? 'A' : icon(it.id)}</span><div><b>${it.stage === 'spot' ? 'Find the pattern' : it.stage === 'basics' ? 'Start here' : esc(lessonById[it.id].title)}</b><small>${it.stage === 'spot' ? '6 quick cards' : it.stage === 'basics' ? 'How to read code. No knowledge needed.' : it.review ? `Review: ${it.key !== it.id && it.key ? 'a new problem' : `${STAGE[it.stage].name.toLowerCase()} it again`}` : STAGE[it.stage].what}</small></div></li>`).join('');
  const all = left < 0;
  app.className = 'home';
  app.innerHTML = `
    <header class="stats"><span class="flame ${days ? 'lit' : ''}">${I.flame}<b>${days}</b></span><div class="lv"><b>Level ${lv.n}</b><div class="bar"><i style="width:${lv.into}%"></i></div></div><button id="gear" aria-label="Settings">${I.gear}</button></header>
    <main>
      <section class="today ${all ? 'complete' : ''}">
        <div class="week">${store.week().map((d) => `<span class="${d.done ? 'done' : ''} ${d.today ? 'today' : ''} ${d.rest ? 'rest' : ''}">${d.done ? I.check : d.letter}</span>`).join('')}</div>
        <h1>${all ? 'Done for today' : rest ? 'Rest day' : 'Today'}</h1>
        ${all ? '<p>Come back tomorrow, or keep going below.</p>' : rest ? '<p>Your streak is safe. Nothing to do.</p>' : `<ol>${todo}</ol>`}
        ${all ? '' : `<button class="main ${rest ? 'quiet' : ''}" id="start">${rest ? 'Practice anyway' : left > 0 ? 'Continue' : 'Start'}</button>`}
      </section>
      ${solo ? `<button class="game" id="more"><span class="pip">+</span><div><b>One more problem</b><small>Mixed, as many as you like.</small></div>${I.next}</button>` : ''}
      <button class="game" id="game"><span class="deck"><i></i><i></i><i>?</i></span><div><b>Find the pattern</b><small>Read a problem, name the trick.${store.state.best ? ` Best run: ${store.state.best}` : ''}</small></div>${I.next}</button>
      ${APPLE && !onHomeScreen ? PHONE_NOTE : ''}
      ${real ? `<button class="game" id="real"><span class="pip real">LC</span><div><b>Try a real one</b><small>LeetCode ${real.n}: ${esc(real.title)}</small></div>${I.next}</button>` : ''}
      <button class="game" id="basics" ${solo || plan.items.some((i) => i.stage === 'basics' && !i.done) ? 'hidden' : ''}><span class="pip">A</span><div><b>Start here</b><small>How to read code, in ${basics.length} small cards.${store.state.basics ? ' Done.' : ''}</small></div>${I.next}</button>
      <h2>The path</h2>
      <div class="path">${lessons.map((l, i) => `<button class="stop ${l.id === here.id ? 'here' : ''} ${store.countDone(l.id) === 4 ? 'full' : store.countDone(l.id) ? 'some' : ''}" data-id="${l.id}" style="--x:${[0, 1, 1.6, 1, 0, -1, -1.6, -1][i % 8]}"><span class="disc">${ring(l.id)}${icon(l.id)}</span><b>${esc(l.title)}</b><small>${esc(nick[l.id])}</small></button>`).join('')}</div>
    </main>`;
  if (!all) $('#start').onclick = () => go(pathFor(plan.items[left], left));
  if (solo) $('#more').onclick = () => go('practice');
  $('#game').onclick = () => go('spot');
  if (real) $('#real').onclick = () => go(leetPath(real));
  $('#basics').onclick = () => go('basics/0');
  $('#gear').onclick = () => go('settings');
  $$('.stop').forEach((b) => { b.onclick = () => go(`lesson/${b.dataset.id}`); });
  keys = (e) => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && !all) { $('#start').click(); return true; } return false; };
}

function lessonScreen(id) {
  const l = lessonById[id], next = store.nextStage(id);
  page({ title: '', cls: 'intro', body: `<div class="hero"><span class="disc big">${ring(id, 132)}${icon(id)}</span><h1>${esc(l.title)}</h1><p class="nick">${esc(nick[id])}</p><p class="clue"><small>Think of it when you see</small>${explain(esc(words[id].clue))}</p></div>
    <div class="stages">${store.STAGES.map((s, i) => `<button data-s="${s}" class="${store.stageDone(id, s) ? 'done' : s === next ? 'now' : ''}"><span class="pip">${store.stageDone(id, s) ? I.check : i + 1}</span><div><b>${STAGE[s].name}</b><small>${STAGE[s].what}</small></div>${I.next}</button>`).join('')}</div>
    <h2>New problems</h2><p class="under">The same idea in a different story. This is how you find out if you really have it.</p>
    <div class="stages" id="more">${extrasOf(id).map((x, i) => { const n = store.state.solved[x.key]?.n; return `<button data-k="${x.key}" class="${n ? 'done' : ''}"><span class="pip">${n ? I.check : i + 1}</span><div><small class="ask2">${esc(x.ask)}</small></div>${I.next}</button>`; }).join('')}</div>
    <h2>On LeetCode</h2><p class="under">Real problems for this pattern.</p>
    <div class="stages" id="leet">${leetOf(id).map((x) => { const r = store.state.leet[x.slug]?.result; return `<button data-n="${x.n}" class="${r === 'alone' ? 'done' : ''}"><span class="pip real">${r === 'alone' ? I.check : 'LC'}</span><div><b>${esc(x.title)}</b><small>${x.level}${r ? `. ${LEET[r].said}` : ''}</small></div>${I.next}</button>`; }).join('')}</div>`,
    footer: `<button class="main">${next ? STAGE[next].name : 'Write it again'}</button>` });
  const open = (s) => go(s === 'learn' ? `learn/${id}/0` : `${s}/${id}`);
  $$('.stages [data-s]').forEach((b) => { b.onclick = () => open(b.dataset.s); });
  $$('#more button').forEach((b) => { b.onclick = () => go(`${store.reach(id)}/${b.dataset.k}`); });
  $$('#leet button').forEach((b) => { b.onclick = () => go(leetPath(leetOf(id).find((x) => x.n === Number(b.dataset.n)))); });
  $('footer .main').onclick = () => open(next || 'write');
}

// ---------- start here: how to read code
/** One idea, one picture of code, one tap question. */
function lessonCard({ card: b, progress, kicker, exit = '', side = '', button, onDone, onSide }) {
  page({ progress, exit, cls: 'basics', body: `<p class="kicker">${kicker}</p><h1>${esc(b.title)}</h1>${b.text.map((t) => `<p>${esc(t)}</p>`).join('')}${b.pic || ''}<pre class="bigcode">${paint(b.code.join('\n'))}</pre><h2>${esc(b.q)}</h2><div class="options">${mixed(b.options).map((o, i) => `<button class="option" data-ok="${o === b.options[0] ? 1 : ''}"><i>${i + 1}</i>${esc(o)}</button>`).join('')}</div><div class="say" aria-live="polite"></div>`, footer: `${side}<button class="main" disabled>${button}</button>` });
  if (side) $('footer .side').onclick = onSide;
  $$('.option').forEach((el) => { el.onclick = () => {
    if (!el.dataset.ok) { el.classList.add('wrong'); el.disabled = true; shake(el); return say('bad', 'Not that one.', 'Read the lines again, one at a time.'); }
    el.classList.add('right'); $$('.option').forEach((o) => { o.disabled = true; }); say('good', 'Right.', b.why); $('footer .main').disabled = false; buzz(15);
  }; });
  $('footer .main').onclick = onDone;
  keys = (e) => { const o = $$('.option')[Number(e.key) - 1]; if (o && !o.disabled) { o.click(); return true; } if (e.key === 'ArrowRight' && !$('footer .main').disabled) { onDone(); return true; } return false; };
}
function basicsScreen(n, day) {
  const q = suffix(day), last = n === basics.length - 1;
  lessonCard({ card: basics[n], progress: n / basics.length, kicker: `Start here · ${n + 1} of ${basics.length}`, button: last ? 'Finish' : 'Continue',
    side: n ? `<button class="side" aria-label="Back">${I.back}</button>` : '', onSide: () => go(`basics/${n - 1}${q}`),
    onDone: () => {
      if (!last) return go(`basics/${n + 1}${q}`);
      const earned = store.finishBasics(), all = day === null ? false : store.finishDaily(day), items = store.daily().items, left = items.findIndex((i) => !i.done);
      celebrate({ art: '<span class="disc big start"><b>A</b></span>', title: 'You know the basics', line: 'You can always read these cards again from the home screen.', earned, up: false, burst: true, main: day !== null && !all ? ['Next: your first pattern', pathFor(items[left], left)] : ['Home', ''] });
    } });
}

// ---------- the Python a problem needs, right before it needs it
const missingPieces = (key) => piecesIn(solution(problemById[key])).filter((c) => !store.state.py[c.id]);
let piecesSeen = 0, piecesFor = '';
function piecesScreen(key, stage, day) {
  const left = missingPieces(key), card = left[0], p = problemById[key];
  if (piecesFor !== key) { piecesFor = key; piecesSeen = 0; }
  const next = () => { store.learnPiece(card.id); piecesSeen += 1; route(); }; // same address: when no card is left, the problem opens
  lessonCard({ card, progress: piecesSeen / (piecesSeen + left.length), exit: day === null ? `lesson/${p.id}` : '', button: left.length > 1 ? 'Continue' : `Now ${STAGE[stage].name.toLowerCase()} it`,
    kicker: `<span>Python you need for this one</span><span>${left.length} left</span>`, side: '<button class="side wide">I know this</button>', onSide: next, onDone: () => { store.addXp(2); next(); } });
}

// ---------- real LeetCode problems
const LEET = {
  alone: { label: 'Solved it alone', said: 'Solved alone', title: 'You solved a real one', line: (d) => `That is the goal. The pattern comes back on ${d}.` },
  help: { label: 'Solved it with help', said: 'Solved with help', title: 'Solved with help', line: (d) => `Good. You practise the pattern on ${d}, then try this one again without help.` },
  stuck: { label: 'I got stuck', said: 'Got stuck, try again', title: 'Now you know what to practise', line: (d) => `Trying counts. You get the pattern again on ${d}, with a new problem.` },
};
const leetPath = (x) => `leet/${x.id}/${leetOf(x.id).findIndex((y) => y.n === x.n)}`;
const nice = (key) => new Date(`${key}T12:00`).toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' });
function leetScreen(id, n) {
  const x = leetOf(id)[n] || leetOf(id)[0], easy = extrasOf(id).map((e) => e.key).find((k) => !store.state.solved[k]);
  page({ title: 'On LeetCode', exit: `lesson/${id}`, cls: 'leet', body: `<p class="kicker">LeetCode ${x.n} · ${x.level}</p><h1>${esc(x.title)}</h1>
    <p>${explain(esc(x.ask))}</p><p class="note"><b>What is different there</b>${esc(x.tip)}</p>
    <details><summary>First time on LeetCode?</summary><ul><li>Choose <b>Python3</b> above the editor.</li><li>There is a line that starts with <code>def</code> already. Write your code below it, one step to the right.</li><li>You will see the word <code>self</code>. Leave it there and ignore it.</li><li>Press <b>Run</b> to try it, then <b>Submit</b>.</li></ul></details>
    <a class="main open" href="${x.url}" target="_blank" rel="noopener">Open on LeetCode</a>
    <p class="under">LeetQuest is not affiliated with LeetCode.</p>
    <h2>How did it go?</h2><p class="under">Stop after about 20 minutes. Being stuck is fine, and it tells the app what to repeat.</p>
    <div class="options">${Object.entries(LEET).map(([k, v]) => `<button class="option" data-r="${k}">${v.label}</button>`).join('')}</div>` });
  $$('.option').forEach((b) => { b.onclick = () => {
    const r = b.dataset.r, before = store.level().n, earned = store.recordLeet(x, r);
    celebrate({ art: `<span class="disc big">${ring(id, 132)}${icon(id)}</span>`, title: LEET[r].title, line: LEET[r].line(nice(store.state.review[id].due)), earned, up: store.level().n > before, burst: r === 'alone', main: r !== 'alone' && easy ? ['Practise a new one here', `${store.reach(id)}/${easy}`] : ['Home', ''] });
  }; });
}

// ---------- 1. watch, then answer
function learnScreen(id, step, day) {
  const l = lessonById[id], c = checks[id], q = suffix(day);
  const exit = day === null ? `lesson/${id}` : '';
  const forward = () => (step < 6 ? go(`learn/${id}/${step + 1}${q}`) : finish(id, 'learn', day, {}));
  const backward = () => go(`learn/${id}/${step - 1}${q}`);
  const foot = (ok, label = 'Continue') => `${step > 0 ? `<button class="side" aria-label="Back">${I.back}</button>` : ''}<button class="main" ${ok ? '' : 'disabled'}>${label}</button>`;
  const wire = () => { $('footer .main').onclick = forward; if (step > 0) $('footer .side').onclick = backward; };
  keys = (e) => {
    if (e.key === 'ArrowRight' && !$('footer .main').disabled) { forward(); return true; }
    if (e.key === 'ArrowLeft' && step > 0) { backward(); return true; }
    const n = Number(e.key); const options = $$('.option:not(:disabled)');
    if (n >= 1 && $$('.option')[n - 1] && options.length) { $$('.option')[n - 1].click(); return true; }
    if (e.key === ' ' && $('video')) { e.preventDefault(); $('.screen').click(); return true; }
    return false;
  };

  if (step === 0) {
    page({ progress: 0.04, exit, cls: 'story', body: `<div class="ask"><span class="disc big">${icon(id)}</span><p class="kicker">${esc(l.title)}</p><h1>Picture this</h1></div>${stories[id].map((s) => `<p>${esc(s)}</p>`).join('')}`, footer: foot(true, 'Show me') });
    wire();
    return;
  }
  if (step <= 4) {
    page({ progress: step / 6, exit, cls: 'learn', body: `<p class="kicker">${esc(l.title)} · ${step} of 4</p><h1>${esc(words[id].steps[step - 1])}</h1><button class="screen" aria-label="Play or pause"><video ${PACKAGED ? '' : `src="${clipUrl(id, step)}"`} muted playsinline autoplay preload="auto"></video><span class="cover">${I.again}</span></button><div class="seek"><i></i></div><ol class="captions" aria-live="polite"></ol><p class="tip">Tap a sentence to see it again.</p>`, footer: foot(true) });
    wire();
    const v = $('video'), screen = $('.screen'), cap = $('.captions'), seek = $('.seek i');
    let lines = [], shown = -1;
    // The Android app hands over whole files, and a player needs parts of them. A copy in memory can do both.
    if (PACKAGED) fetch(clipUrl(id, step)).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((clip) => { if (!v.isConnected) return; const url = URL.createObjectURL(clip); onLeave(() => URL.revokeObjectURL(url)); v.src = url; }).catch(() => v.onerror());
    media.then(([captions, crops]) => {
      if (!v.isConnected) return;
      lines = (captions[`${sceneById[id]}Step${step}`] || []).map(([t, old], i) => [t, simple[id][step - 1][i] ?? old]);
      const [x, y, w, h] = crops[`${sceneById[id]}Step${step}`] || [0, 0, 1, 1];
      screen.style.aspectRatio = `${w * 16} / ${h * 9}`; screen.style.setProperty("--ar", (w * 16) / (h * 9));
      Object.assign(v.style, { width: `${100 / w}%`, left: `${(-100 * x) / w}%`, top: `${(-100 * y) / h}%` });
      tick();
    });
    const tick = () => {
      const n = lines.findLastIndex(([t]) => t <= v.currentTime + 0.05);
      if (n !== shown && n >= 0) {
        for (let i = cap.children.length; i <= n; i++) cap.insertAdjacentHTML('beforeend', `<li data-i="${i}">${explain(esc(lines[i][1]))}</li>`);
        shown = n;
        [...cap.children].forEach((li, i) => li.classList.toggle('now', i === n));
        cap.children[n].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      if (v.duration) seek.style.width = `${(100 * v.currentTime) / v.duration}%`;
      screen.classList.toggle('paused', v.paused);
    };
    const timer = setInterval(tick, 80);
    onLeave(() => { clearInterval(timer); v.pause(); });
    v.onended = () => $('footer .main').classList.add('ready');
    cap.onclick = (e) => { const li = e.target.closest('li'); if (li && !e.target.closest('.word')) { v.currentTime = lines[li.dataset.i][0] + 0.01; v.play(); } };
    v.onerror = () => { cap.innerHTML = '<li class="now">This clip is not on your phone yet. Go online once to load it.</li>'; };
    screen.onclick = () => { if (v.ended) { v.currentTime = 0; v.play(); } else if (v.paused) v.play(); else v.pause(); };
    $('.seek').onclick = (e) => { const b = e.currentTarget.getBoundingClientRect(); v.currentTime = ((e.clientX - b.left) / b.width) * v.duration; };
    return;
  }

  if (step === 5) {
    page({ progress: 5 / 6, exit, body: `<div class="ask"><span class="disc">${icon(id)}</span><h1>${explain(esc(c.q))}</h1></div><div class="options">${mixed(c.options).map((o, i) => `<button class="option" data-ok="${o === c.options[0] ? 1 : ''}"><i>${i + 1}</i>${esc(o)}</button>`).join('')}</div><div class="say" aria-live="polite"></div>`, footer: foot(false) });
    wire();
    $$('.option').forEach((b) => { b.onclick = () => {
      if (b.dataset.ok) { b.classList.add('right'); $$('.option').forEach((o) => { o.disabled = true; }); say('good', 'Right.', c.why); $('footer .main').disabled = false; buzz(15); }
      else { b.classList.add('wrong'); b.disabled = true; shake(b); say('bad', 'Not that one.', 'Try another, or go back and watch the last step again.'); }
    }; });
    return;
  }

  const order = mixed(c.moves), put = [];
  page({ progress: 0.95, exit, body: `<div class="ask"><span class="disc">${icon(id)}</span><h1>What comes first? Tap the moves in order.</h1></div><ol class="order">${c.moves.map((_, i) => `<li><i>${i + 1}</i><span></span></li>`).join('')}</ol><div class="options">${order.map((m, i) => `<button class="option" data-m="${esc(m)}"><i>${i + 1}</i>${esc(m)}</button>`).join('')}</div><div class="say" aria-live="polite"></div>`, footer: foot(false, 'Finish') });
  wire();
  $$('.option').forEach((b) => { b.onclick = () => {
    if (b.dataset.m !== c.moves[put.length]) { shake(b); say('bad', 'Not yet.', put.length ? `What happens right after “${put.at(-1)}”?` : 'Something else has to happen before that.'); return; }
    const li = $$('.order li')[put.length]; put.push(b.dataset.m); li.classList.add('set'); $('span', li).textContent = b.dataset.m; b.disabled = true; b.classList.add('gone'); say('', '', ''); buzz(10);
    if (put.length === 3) { say('good', 'That is the whole pattern.', 'Next you build it out of blocks.'); $('footer .main').disabled = false; }
  }; });
}
const say = (cls, head, body) => { const el = $('.say'); el.className = `say ${cls}`; el.innerHTML = head ? `<b>${esc(head)}</b> ${explain(esc(body))}` : ''; if (head) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
const shake = (el) => { buzz([20, 40, 20]); el.animate([0, -6, 6, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 260); };

// ---------- shared by the three coding stages
const example = (p) => { const t = p.tests[0]; const [, want] = [0, t.want]; return `<div class="example"><code>${esc(`${p.fn}(${t.args.join(', ')})`)}</code>${I.next}<code class="want">${esc(want)}</code></div>`; };
const task = (p) => `<section class="task"><p>${explain(esc(p.ask))}</p>${example(p)}</section>`;
// Practice shows every small test, because nothing else explains the special cases.
const soloTask = (p) => {
  const text = p.tests.map((t) => t.args.join()).join(), first = p.tests[0].check?.startsWith('values');
  return `<section class="task"><p>${explain(esc(blind[p.key] || p.ask))}</p>${p.tests.map((t) => `<div class="example"><code>${esc(`${p.fn}(${t.args.join(', ')})`)}</code>${I.next}<code class="want">${esc(t.want)}</code></div>`).join('')}</section>
    ${/chain|circle/.test(text) ? `<p class="given">${/circle/.test(text) ? 'circle([1, 2, 3], 1) is a linked list whose last node points back to place 1. ' : 'chain([1, 2, 3]) is a linked list. '}You get its first node. A node has .val and .next${first ? '. Give back the first node of the new list' : ''}.</p>` : ''}
    ${big[p.key] ? `<p class="given">It must also be quick with ${esc(big[p.key][0])}.</p>` : ''}`;
};
const chips = (p) => { const list = piecesIn(solution(p)); return list.length ? `<div class="chiprow">${list.map((c) => `<button type="button" class="chip" data-p="${c.id}">${esc(c.name)}</button>`).join('')}</div>` : ''; };
const codeFooter = `<button class="side wide" id="hint">Hint</button><button class="main" id="run">Run</button>`;
const kind = (code) => (/^(while|for)\b/.test(code) ? 'loop' : /^(if|else|elif)\b/.test(code) ? 'when' : /^return\b/.test(code) ? 'give' : /^def\b/.test(code) ? 'make' : 'do');
const draftKey = (id, stage) => `${id}:${stage}`;
const keep = (id, stage, value) => { store.state.drafts[draftKey(id, stage)] = value; store.save(); };
const hold = (id, stage) => store.state.drafts[draftKey(id, stage)];

async function runCode({ id, stage, source, day, helped, button, onError }) {
  if (button.disabled) return;
  const p = problemById[id];
  button.disabled = true; button.innerHTML = '<span class="spin"></span>Running';
  const slow = setTimeout(() => { button.innerHTML = '<span class="spin"></span>Starting Python'; }, 900);
  let result;
  try { result = await runPython(p, source, stage === 'practice'); } catch (e) {
    console.error(e);
    result = { ok: false, tests: [], steps: [], error: { kind: 'missing', line: 0, plain: 'Python did not start. Check your connection once, then press Run again.', python: String(e.message || e) } };
  }
  clearTimeout(slow);
  if (!button.isConnected) return;
  button.disabled = false; button.textContent = 'Run';
  onError?.(result.error?.line || 0);
  replay(p, source, result, () => { delete store.state.drafts[draftKey(id, stage)]; (stage === 'practice' ? finishPractice(id, day, helped()) : finish(id, stage, day, { helped: helped() })); }, stage === 'practice');
}

let closeSheet = () => {};
/** The learner's own code, one step at a time, with its real values drawn. */
function replay(p, source, r, done, solo = false) {
  const lines = source.replace(/\n+$/, '').split('\n'), steps = r.steps, study = { ...r, first: steps[0] };
  const test = r.tests[r.shown], good = r.ok;
  let quiz = good && !solo ? questions(steps, lines, p, study) : [], asking = false;
  const head = good ? `All ${r.tests.length} tests pass` : r.error ? (r.error.kind === 'slow' ? 'Right, but too slow' : r.error.kind === 'big' ? 'Not with a big input' : r.error.kind === 'endless' ? 'This never stops' : r.error.kind === 'crash' ? `Python stopped on line ${r.error.line}` : r.error.kind === 'syntax' ? `Line ${r.error.line} is not finished` : 'Not quite') : 'Not the right answer yet';
  const more = good ? '' : r.error ? `<p>${esc(r.error.plain)}</p>${r.error.python ? `<code>${esc(r.error.python)}</code>` : ''}` : `<div class="versus"><span><small>should be</small><b>${esc(test.want)}</b></span><span class="bad"><small>yours gave</small><b>${esc(test.got)}</b></span></div>`;
  const sheet = document.createElement('div');
  sheet.className = `sheet ${good ? 'good' : 'bad'}`;
  sheet.innerHTML = `<div class="verdict"><span class="pip">${good ? I.check : I.close}</span><div><h2>${head}</h2>${more}</div></div>
    ${steps.length ? `<p class="which">Your code with <code>${esc(`${p.fn}(${test.input})`)}</code></p><p class="doing" aria-live="polite"></p><div class="stage"></div>` : ''}
    <pre class="lines">${lines.map((t, i) => `<div data-l="${i + 1}" class="${r.error?.line === i + 1 ? 'broken' : ''}">${paint(t) || ' '}</div>`).join('')}</pre>
    ${steps.length ? `<div class="player"><button class="b" aria-label="One step back">${I.back}</button><button class="p" aria-label="Play or pause">${I.pause}</button><button class="f" aria-label="One step on">${I.next}</button><input type="range" min="0" max="${steps.length - 1}" value="0" aria-label="Step"/><button class="speed">1×</button></div><div class="guess" hidden></div>` : ''}
    <div class="foot">${good ? '<button class="side wide" data-skip>Skip</button><button class="main">Continue</button>' : '<button class="main shut">Fix it</button>'}</div>`;
  app.append(sheet);
  buzz(good ? [15, 40, 15] : 40);
  document.activeElement?.blur();
  let at = 0, playing = true, speed = 1, timer;
  // What each line does, in words. Lines the learner wrote differently simply have no sentence.
  const says = Object.fromEntries([...p.blocks, p.trap].flatMap((b) => b.lines.map((l) => [plain(l.code), b.words[0].toUpperCase() + b.words.slice(1)])));
  const stage = $('.stage', sheet), range = $('input', sheet), code = $('.lines', sheet);
  const show = (n) => {
    at = Math.max(0, Math.min(steps.length - 1, n));
    if (quiz.length && at >= quiz[0].at) at = quiz[0].at; // no looking ahead past an open question
    const prev = steps[at - 1];
    const s = steps[at];
    glide(stage, draw(s, prev, p, study) + (s.ret !== undefined && s.depth === 1 ? `<div class="ret">gives back <b>${esc(s.ret)}</b></div>` : ''));
    $('.doing', sheet).textContent = says[lines[s.line - 1]?.trim()] || '';
    $$('.now', code).forEach((el) => el.classList.remove('now'));
    const row = $(`[data-l="${s.line}"]`, code);
    if (row) { row.classList.add('now'); code.scrollTop = row.offsetTop - code.clientHeight / 2 + 12; }
    range.value = at;
    $('.p', sheet).innerHTML = playing ? I.pause : I.play;
    if (quiz.length && at === quiz[0].at && !asking) guess(quiz[0]);
  };
  // Stop and guess, before the replay shows it.
  const guess = (m) => {
    asking = true; playing = false; clearTimeout(timer);
    const box = $('.guess', sheet), player = $('.player', sheet); player.hidden = true; box.hidden = false;
    $('.doing', sheet).textContent = 'What happens next?';
    box.innerHTML = `<p>${esc(m.text)}${m.code ? ` <code>${esc(m.code)}</code>` : ''}</p>${m.options ? `<div>${m.options.map((o) => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}`;
    const on = () => { asking = false; quiz.shift(); box.hidden = true; player.hidden = false; footer(); playing = true; show(at + 1); beat(); };
    const settle = (ok) => {
      stage.classList.remove('tapping'); stage.onclick = null;
      box.innerHTML = `<p class="${ok ? 'yes' : 'no'}"><b>${ok ? 'Yes.' : m.type === 'yes' ? `It is ${m.answer === 'Yes' ? 'true' : 'not true'}.` : 'Not quite.'}</b> ${esc(m.why)}</p><div><button class="go">Go on</button></div>`;
      if (ok) { store.addXp(2); buzz(15); } else { shake(box); }
      $('.go', box).onclick = on; $('.go', box).focus({ preventScroll: true });
    };
    if (m.type === 'tap') {
      stage.classList.add('tapping'); $(`[data-cell="${m.list}:0"]`, stage)?.closest('.cells').classList.add('pickme');
      $('.pickme', stage)?.scrollIntoView({ block: 'nearest' });
      stage.onclick = (e) => { const cell = e.target.closest('.pickme [data-cell]'); if (!cell) return; const n = Number(cell.dataset.cell.split(':')[1]); cell.classList.add(n === m.answer ? 'hit' : 'miss'); $(`[data-cell="${m.list}:${m.answer}"]`, stage).classList.add('hit'); settle(n === m.answer); };
    } else $$('button', box).forEach((b) => { b.onclick = () => settle(b.dataset.o === m.answer); });
  };
  const footer = () => {
    if (!good) return;
    const main = $('.foot .main', sheet), side = $('.foot .side', sheet);
    main.disabled = quiz.length > 0; main.textContent = quiz.length ? `${quiz.length} ${quiz.length === 1 ? 'guess' : 'guesses'} left` : 'Continue'; side.textContent = quiz.length ? 'Skip' : 'My code';
  };
  const beat = () => { clearTimeout(timer); if (playing) timer = setTimeout(() => { if (at >= steps.length - 1) { playing = false; show(at); } else { show(at + 1); beat(); } }, quiz.length && quiz[0].at - at > 3 ? 140 : 800 / speed); };
  const toggle = () => { playing = !playing; if (playing && at >= steps.length - 1) at = 0; show(at); beat(); };
  const by = (n) => { playing = false; clearTimeout(timer); show(at + n); };
  const m9 = (n) => (stage.classList.contains('tapping') ? $(`.pickme [data-cell$=":${n}"]`, stage) : $$('.guess button', sheet)[n - 1]); // number keys answer; for boxes, the place number
  const oldKeys = keys;
  const close = () => { clearTimeout(timer); sheet.remove(); keys = oldKeys; };
  closeSheet = close;
  onLeave(() => clearTimeout(timer));
  if (steps.length) {
    footer(); show(0); beat();
    $('.p', sheet).onclick = toggle; $('.b', sheet).onclick = () => by(-1); $('.f', sheet).onclick = () => by(1);
    range.oninput = () => { playing = false; clearTimeout(timer); show(Number(range.value)); };
    $('.speed', sheet).onclick = (e) => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; e.target.textContent = `${speed}×`; beat(); };
  }
  if (good) {
    footer();
    $('[data-skip]', sheet).onclick = () => { if (!quiz.length) return close(); quiz = []; asking = false; stage.classList.remove('tapping'); stage.onclick = null; $('.guess', sheet).hidden = true; $('.player', sheet).hidden = false; footer(); playing = true; show(at); beat(); };
  }
  keys = (e) => { if (!steps.length) return false; if (asking) { const n = Number(e.key), b = m9(n); if (b) { b.click(); return true; } return false; } if (e.key === ' ') { e.preventDefault(); toggle(); return true; } if (e.key === 'ArrowRight') { by(1); return true; } if (e.key === 'ArrowLeft') { by(-1); return true; } return false; };
  $$('.shut', sheet).forEach((b) => { b.onclick = close; });
  if (good) $('.foot .main', sheet).onclick = () => { close(); done(); };
}

function finish(key, stage, day, { helped = false }) {
  const id = key.split('~')[0], extra = key !== id;
  const before = store.level().n, earned = store.finishStage(key, stage, { helped });
  const next = store.nextStage(id), full = !next;
  const all = day === null ? false : store.finishDaily(day);
  const items = store.daily().items, left = items.findIndex((i) => !i.done);
  const l = lessonById[id], another = extrasOf(id).map((x) => x.key).find((k) => !store.state.solved[k]), real = store.nextLeet(id);
  celebrate({
    art: `<span class="disc big">${ring(id, 132)}${icon(id)}</span>`,
    title: all ? 'Done for today' : extra ? 'New problem solved' : full && stage === 'write' ? `You can write ${l.title} yourself` : `${STAGE[stage].name}: done`,
    line: helped ? 'You used a hint, so this one comes back tomorrow.' : stage === 'learn' ? 'You know how it moves.' : store.state.review[id] ? `It comes back for review on ${nice(store.state.review[id].due)}.` : '',
    earned, up: store.level().n > before,
    main: day !== null ? (all ? ['Home', ''] : [`Next: ${nameOf(items[left])}`, pathFor(items[left], left)]) : extra || full ? (another ? ['Another new one', `${store.reach(id)}/${another}`] : ['Back to the pattern', `lesson/${id}`]) : next ? [`Next: ${STAGE[next].name.toLowerCase()}`, next === 'learn' ? `learn/${id}/0` : `${next}/${id}`] : ['Home', ''],
    burst: (full && stage === 'write') || all,
  });
  if (stage === 'write' && real && !helped) wonLink(`Try it on LeetCode: ${real.title}`, leetPath(real));
}
function finishPractice(key, day, helped) {
  const id = key.split('~')[0], l = lessonById[id], before = store.level().n, earned = store.finishPractice(key, { helped });
  const all = day === null ? false : store.finishDaily(day), items = store.daily().items, left = items.findIndex((i) => !i.done), real = store.nextLeet(id);
  celebrate({
    art: `<span class="disc big">${ring(id, 132)}${icon(id)}</span>`, title: all ? 'Done for today' : helped ? 'Solved, with a hint' : 'Solved',
    line: `The pattern was ${l.title}: ${nick[id][0].toLowerCase()}${nick[id].slice(1)}. ${helped ? 'Tomorrow you get another problem for it.' : `It comes back on ${nice(store.state.review[id].due)}.`}`,
    earned, up: store.level().n > before, burst: all || !helped,
    main: day === null ? ['Another one', 'practice'] : all || left < 0 ? ['Home', ''] : ['Next problem', pathFor(items[left], left)],
  });
  if (helped) wonLink('See how this pattern works', `lesson/${id}`); else if (real) wonLink(`Try it on LeetCode: ${real.title}`, leetPath(real));
}
const wonLink = (label, path) => { const b = document.createElement('button'); b.className = 'quiet link'; b.textContent = label; b.onclick = () => go(path, { replace: true }); $('main').append(b); };
function celebrate({ art, title, line, earned, up, main, burst }) {
  leave.forEach((fn) => fn()); leave = []; keys = null;
  page({ progress: 1, cls: 'won', body: `${burst ? `<div class="burst">${Array.from({ length: 22 }, (_, i) => `<i style="--a:${i * 16.4}deg;--d:${90 + (i % 4) * 34}px;--c:${i % 3}"></i>`).join('')}</div>` : ''}${art}<h1>${esc(title)}</h1><p>${esc(line)}</p><div class="gain"><b>+${earned} XP</b>${up ? `<b class="up">Level ${store.level().n}</b>` : ''}${store.streak() ? `<b class="fire">${I.flame}${store.streak()}</b>` : ''}</div>`, footer: `${main[1] ? '<button class="side wide" id="home">Home</button>' : ''}<button class="main">${esc(main[0])}</button>` });
  $('footer .main').onclick = () => go(main[1], { replace: true });
  if ($('#home')) $('#home').onclick = () => go('', { replace: true });
}

// ---------- 2. build it from blocks
function buildScreen(id, day) {
  const p = problemById[id], INDENT = 24;
  warmUp().catch(() => {});
  const pieces = Object.fromEntries([...p.blocks, p.trap].map((b) => [b.id, b]));
  const saved = hold(id, 'build');
  let placed = saved?.placed.map((x) => ({ ...x })) || [], tray = saved?.tray.slice() || mixed([...p.blocks, p.trap]).map((b) => b.id);
  let picked = null, broken = 0, helped = saved?.helped || false, drag = null;
  page({ title: 'Build', exit: day === null ? `lesson/${p.id}` : '', cls: 'coding build', body: `${task(p)}<div class="program"></div><div class="say" aria-live="polite"></div>`, footer: `<div class="tray"></div><div class="row">${codeFooter}</div>` });
  const program = $('.program'), trayEl = $('.tray'), scroller = $('main');
  const opens = (x) => plain(pieces[x.id].lines.at(-1).code).endsWith(':');
  const deepest = (i, list = placed) => { const above = list[i - 1]; return !above ? 0 : above.indent + (pieces[above.id].lines.at(-1).indent - pieces[above.id].indent) + (opens(above) ? 1 : 0); };
  const face = (b) => `<b>${esc(b.words)}</b><code>${b.lines.map((l) => `${'  '.repeat(l.indent - b.indent)}${paint(plain(l.code))}`).join('\n')}</code>`;
  const source = () => toPython(p, placed.map((x) => ({ block: pieces[x.id], indent: x.indent })));
  const alike = (a, b) => JSON.stringify(pieces[a].lines.map((l) => l.code)) === JSON.stringify(pieces[b].lines.map((l) => l.code));
  const badBlock = () => { let line = 2; return placed.findIndex((x) => { const n = pieces[x.id].lines.length, hit = broken >= line && broken < line + n; line += n; return hit; }); };
  const persist = () => keep(id, 'build', { placed, tray, helped });

  function render() {
    const bad = badBlock();
    const slot = drag?.over ? `<div class="slotline" style="--in:${drag.over.indent}"><i></i></div>` : '';
    program.innerHTML = `<div class="def"><code>${paint(`def ${p.fn}(${p.args}):`)}</code></div><div class="stack">${placed.length || slot ? '' : '<p class="empty">Tap a block, or drag it here.</p>'}${placed.map((x, i) => `${drag?.over?.i === i ? slot : ''}<div class="block ${kind(pieces[x.id].lines[0].code)} ${picked === x.id ? 'picked' : ''} ${i === bad ? 'broken' : ''} ${drag?.id === x.id ? 'lifted' : ''}" data-id="${x.id}" data-key="b${x.id}" style="--in:${x.indent}" tabindex="0" role="button">${'<s></s>'.repeat(x.indent)}<span class="grip" aria-hidden="true"></span><div>${face(pieces[x.id])}</div>${picked === x.id ? `<nav><button data-a="out" aria-label="Move left" ${x.indent ? '' : 'disabled'}>${I.back}</button><button data-a="in" aria-label="Move right" ${x.indent < deepest(i) ? '' : 'disabled'}>${I.next}</button><button data-a="off" aria-label="Take it out">${I.close}</button></nav>` : ''}</div>`).join('')}${drag?.over && drag.over.i >= placed.length ? slot : ''}</div>`;
    trayEl.classList.toggle('two', tray.length > 3);
    trayEl.innerHTML = tray.map((k) => `<div class="block ${kind(pieces[k].lines[0].code)} ${drag?.id === k ? 'lifted' : ''}" data-id="${k}" tabindex="0" role="button"><div>${face(pieces[k])}</div></div>`).join('') || '<p class="empty">All blocks used. Press Run.</p>';
  }
  const redraw = () => { const x = trayEl.scrollLeft; const old = new Map($$('[data-key]', program).map((el) => [el.dataset.key, el.getBoundingClientRect()])); render(); trayEl.scrollLeft = x; $$('[data-key]', program).forEach((el) => { const a = old.get(el.dataset.key), b = el.getBoundingClientRect(); if (a && Math.abs(a.top - b.top) + Math.abs(a.left - b.left) > 1) el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' }); }); };
  const keyId = (el) => (el.dataset.id === 'trap' ? 'trap' : Number(el.dataset.id));
  const put = (k, i, indent) => {
    placed = placed.filter((x) => x.id !== k); tray = tray.filter((x) => x !== k);
    placed.splice(i, 0, { id: k, indent: Math.max(0, Math.min(deepest(i), indent)) });
    picked = k; broken = 0; persist(); redraw(); buzz(8);
    $(`.program [data-id="${k}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const takeOff = (k) => { placed = placed.filter((x) => x.id !== k); if (!tray.includes(k)) tray.push(k); picked = null; broken = 0; persist(); redraw(); };
  const tapTray = (k) => { const at = picked === null ? placed.length : placed.findIndex((x) => x.id === picked) + 1; put(k, at, deepest(at)); };
  const nudge = (k, by) => { const i = placed.findIndex((x) => x.id === k), x = placed[i]; const to = Math.max(0, Math.min(deepest(i), x.indent + by)); if (to !== x.indent) { x.indent = to; broken = 0; persist(); redraw(); buzz(6); } };

  // Dragging. The tray only scrolls sideways, so pulling a card up is always a drag.
  let onNav = false; // a tap also fires a late click, which may land on a button that just appeared there
  const press = (e) => {
    onNav = Boolean(e.target.closest('nav'));
    if (e.button || onNav) return;
    const el = e.target.closest('.block'); if (!el) return;
    const inTray = trayEl.contains(el), grip = Boolean(e.target.closest('.grip')), k = keyId(el), box = el.getBoundingClientRect();
    const beside = getComputedStyle(trayEl).touchAction === 'pan-y'; // two columns: the tray scrolls up and down
    const start = { x: e.clientX, y: e.clientY }; let moved = false, ghost, last = e, pump;
    const target = () => {
      const area = program.getBoundingClientRect();
      const off = trayEl.getBoundingClientRect(); if (last.clientX > off.left && last.clientX < off.right && last.clientY > off.top - 4) return null;
      const list = placed.filter((x) => x.id !== k);
      const rows = $$('.block', program).filter((b) => keyId(b) !== k);
      let i = rows.findIndex((b) => { const r = b.getBoundingClientRect(); return last.clientY < r.top + r.height / 2; });
      if (i < 0) i = list.length;
      const want = Math.round((last.clientX - start.x + box.left - area.left - 8) / INDENT);
      const most = deepest(i, list);
      const real = i === list.length ? placed.length : placed.findIndex((x) => x.id === list[i].id);
      return { i: real, at: i, indent: Math.max(0, Math.min(most, inTray && box.left > area.left + 100 && last.clientX > start.x - 40 ? most : want)) };
    };
    const move = (ev) => {
      last = ev;
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!moved) {
        if (ev.pointerType === 'touch' ? (inTray ? !(beside ? dx < -8 && Math.abs(dx) > Math.abs(dy) * 0.8 : dy < -8 && Math.abs(dy) > Math.abs(dx) * 0.8) : !grip || Math.hypot(dx, dy) < 5) : Math.hypot(dx, dy) < 5) return;
        moved = true; picked = null;
        ghost = el.cloneNode(true); ghost.classList.add('ghost-block'); ghost.style.width = `${Math.min(box.width, 280)}px`; document.body.append(ghost);
        drag = { id: k, over: null }; buzz(8);
        pump = setInterval(() => { const r = scroller.getBoundingClientRect(); if (last.clientY < r.top + 50) scroller.scrollTop -= 8; else if (last.clientY > r.bottom - 50 && last.clientY < r.bottom) scroller.scrollTop += 8; }, 16);
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${box.left + dx}px,${box.top + dy}px) rotate(1.5deg)`;
      const over = target();
      if (JSON.stringify(over) !== JSON.stringify(drag.over)) { drag.over = over; redraw(); }
    };
    const end = (ev) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      clearInterval(pump); ghost?.remove();
      const over = drag?.over; drag = null;
      if (moved) { if (ev.type === 'pointerup' && over) put(k, over.at, over.indent); else if (ev.type === 'pointerup' && !inTray) takeOff(k); else redraw(); return; }
      if (ev.type !== 'pointerup' || Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 12) return;
      if (inTray) tapTray(k); else { picked = picked === k ? null : k; redraw(); }
    };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    onLeave(() => { ghost?.remove(); clearInterval(pump); removeEventListener('pointermove', move); });
  };
  program.addEventListener('pointerdown', press); trayEl.addEventListener('pointerdown', press);
  program.addEventListener('click', (e) => { const a = e.target.closest('nav button')?.dataset.a; if (a && (onNav || e.detail === 0)) a === 'off' ? takeOff(picked) : nudge(picked, a === 'in' ? 1 : -1); });
  keys = (e) => {
    const el = document.activeElement?.closest?.('.block'); if (!el) return false;
    const k = keyId(el), refocus = () => $(`.block[data-id="${k}"]`)?.focus();
    if (trayEl.contains(el)) { if (e.key !== 'Enter' && e.key !== ' ') return false; e.preventDefault(); tapTray(k); refocus(); return true; }
    const i = placed.findIndex((x) => x.id === k), act = { ArrowUp: () => i && put(k, i - 1, placed[i].indent), ArrowDown: () => i < placed.length - 1 && put(k, i + 1, placed[i].indent), ArrowLeft: () => nudge(k, -1), ArrowRight: () => nudge(k, 1), Delete: () => takeOff(k), Backspace: () => takeOff(k) }[e.key];
    if (!act) return false;
    e.preventDefault(); act(); refocus(); return true;
  };
  $('#hint').onclick = () => {
    helped = true;
    const i = p.blocks.findIndex((b, n) => !placed[n] || !alike(placed[n].id, b.id) || placed[n].indent !== b.indent);
    if (i < 0) { say('good', 'Every block is in place.', 'Press Run.'); return persist(); }
    const want = p.blocks[i], have = placed[i];
    say('tip', `Line ${i + 1}.`, have && alike(have.id, want.id) ? `Right block. It belongs ${want.indent > have.indent ? 'one step to the right, inside the line above' : 'further left, outside the block above'}.` : `Here I would: ${want.words}.`);
    $(`.tray [data-id="${want.id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    $(`.block[data-id="${want.id}"]`)?.classList.add('glow'); persist();
  };
  $('#run').onclick = (e) => {
    if (!placed.length) return say('tip', 'Nothing to run yet.', 'Tap the block that comes first.');
    picked = null; redraw();
    runCode({ id, stage: 'build', source: source(), day, helped: () => helped, button: e.currentTarget, onError: (n) => { broken = n; redraw(); } });
  };
  render();
}

// ---------- typing helpers
const SYMBOLS = ['(', ')', '[', ']', ':', '=', '<', '>', '+', '-', '*', '/', '.', ',', '_', "'", '{', '}', '%', '^'];
const symbolBar = (tab) => `<div class="symbols">${tab ? '<button data-k="tab">⇥</button><button data-k="untab">⇤</button>' : ''}${SYMBOLS.map((s) => `<button data-k="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
const straight = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\u00a0/g, ' ');
function wireSymbols(act) {
  $('.symbols').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') e.preventDefault(); });
  $('.symbols').addEventListener('mousedown', (e) => e.preventDefault()); // keeps the keyboard open
  $('.symbols').addEventListener('click', (e) => { const k = e.target.dataset.k; if (k) act(k); });
}
const insert = (el, s) => { el.setRangeText(s, el.selectionStart, el.selectionEnd, 'end'); el.dispatchEvent(new Event('input')); };
const FIELD = 'autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"';

// ---------- 3. type the missing pieces
function fillScreen(id, day) {
  const p = problemById[id], saved = hold(id, 'fill');
  warmUp().catch(() => {});
  const answers = p.blocks.flatMap((b) => b.lines.flatMap((l) => [...l.code.matchAll(/«(.+?)»/g)].map((m) => ({ text: m[1], words: b.words }))));
  const typed = answers.map((_, i) => saved?.typed[i] || '');
  let helped = saved?.helped || false, n = 0, last = null;
  const rows = p.blocks.flatMap((b) => b.lines.map((l, k) => {
    const blank = l.code.includes('«');
    return `<div class="fl ${blank ? 'has' : ''}" style="--in:${l.indent + 1}">${k === 0 && blank ? `<small># ${esc(b.words)}</small>` : ''}<span>${l.code.split(/(«.+?»)/).map((t) => (t[0] === '«' ? `<input data-n="${n++}" ${FIELD} enterkeyhint="next" aria-label="${esc(b.words)}"/>` : paint(t))).join('')}</span></div>`;
  })).join('');
  page({ title: 'Fill', exit: day === null ? `lesson/${p.id}` : '', cls: 'coding fill', body: `${task(p)}${chips(p)}<div class="code"><div class="fl" style="--in:0"><span>${paint(`def ${p.fn}(${p.args}):`)}</span></div>${rows}</div><div class="say" aria-live="polite"></div>`, footer: `${symbolBar(false)}<div class="row">${codeFooter}</div>` });
  const inputs = $$('.code input');
  const size = (el) => { el.style.width = `calc(${Math.max(5, el.value.length)}ch + 20px)`; };
  inputs.forEach((el, i) => {
    el.value = typed[i]; size(el);
    el.onfocus = () => { last = el; };
    el.oninput = () => { const s = straight(el.value); if (s !== el.value) { const c = el.selectionStart; el.value = s; el.setSelectionRange(c, c); } typed[i] = s; el.classList.remove('empty'); size(el); keep(id, 'fill', { typed, helped }); };
    el.onkeydown = (e) => { if (e.key === 'Enter' && !e.ctrlKey) { e.preventDefault(); const next = inputs.find((x, k) => k > i && !x.value.trim()) || inputs[i + 1]; next ? next.focus() : (el.blur(), $('#run').click()); } };
  });
  wireSymbols((k) => { const el = last || inputs[0]; el.focus(); insert(el, k); });
  const source = () => { let k = 0; return [`def ${p.fn}(${p.args}):`, ...p.blocks.flatMap((b) => b.lines.map((l) => '    '.repeat(l.indent + 1) + l.code.replace(/«.+?»/g, () => typed[k++].trim())))].join('\n') + '\n'; };
  $('#hint').onclick = () => {
    const same = (a, b) => a.replace(/\s/g, '') === b.replace(/\s/g, '');
    const i = last && !same(last.value, answers[last.dataset.n].text) ? Number(last.dataset.n) : answers.findIndex((a, k) => !same(typed[k], a.text));
    if (i < 0) return say('good', 'All filled in.', 'Press Run.');
    helped = true; keep(id, 'fill', { typed, helped });
    const a = answers[i], first = inputs[i].dataset.asked; inputs[i].focus();
    if (!first) { inputs[i].dataset.asked = 1; say('tip', `${a.words[0].toUpperCase()}${a.words.slice(1)}.`, `It starts with ${a.text.split(/(?<=[\w)\]}])(?=\W)|\s/)[0]} … Press Hint again to see it.`); } else say('tip', 'One way to write it:', a.text);
  };
  $('#run').onclick = (e) => {
    const gap = inputs.find((el) => !el.value.trim());
    if (gap) { gap.classList.add('empty'); gap.focus(); return say('tip', 'One is still empty.', ''); }
    runCode({ id, stage: 'fill', source: source(), day, helped: () => helped, button: e.currentTarget, onError: (line) => $$('.fl').forEach((el, i) => el.classList.toggle('broken', i + 1 === line)) });
  };
}

// ---------- 4. write it all
function writeScreen(id, day, solo = false) {
  const stage = solo ? 'practice' : 'write', p = problemById[id], saved = hold(id, stage), start = `def ${p.fn}(${p.args}):\n    `;
  warmUp().catch(() => {});
  let helped = saved?.helped || false, hints = 0;
  const given = solo ? 'deque, heappush, heappop, Counter, defaultdict' : /deque/.test(solution(p)) ? 'deque' : /heappush/.test(solution(p)) ? 'heappush and heappop' : '';
  page({ title: solo ? 'Practice' : 'Write', exit: day === null && !solo ? `lesson/${p.id}` : '', cls: 'coding write', body: `${solo ? soloTask(p) : task(p)}${given ? `<p class="given">Ready to use: ${given}</p>` : ''}${!solo && p.view.nodes ? '<p class="given">A node has .val and .next</p>' : ''}${solo ? '' : chips(p)}<div class="editor"><ol></ol><div class="sheetcode"><pre aria-hidden="true"></pre><textarea ${FIELD} wrap="off" aria-label="Your code"></textarea></div></div><div class="say" aria-live="polite"></div>`, footer: `${symbolBar(true)}<div class="row">${codeFooter}</div>` });
  const area = $('textarea'), pre = $('.editor pre'), nums = $('.editor ol');
  let bad = 0;
  const sync = () => { pre.innerHTML = `${paint(area.value)}\n `; nums.innerHTML = area.value.split('\n').map((_, i) => `<li class="${i + 1 === bad ? 'broken' : ''}">${i + 1}</li>`).join(''); };
  area.value = saved?.code || start; sync();
  area.oninput = () => { const s = straight(area.value); if (s !== area.value) { const c = area.selectionStart; area.value = s; area.setSelectionRange(c, c); } bad = 0; sync(); keep(id, stage, { code: area.value, helped }); };
  const lineStart = () => area.value.lastIndexOf('\n', area.selectionStart - 1) + 1;
  const shift = (out) => { const a = lineStart(), c = area.selectionStart, pad = area.value.slice(a).match(/^ */)[0].length; if (out) { const cut = Math.min(4, pad); area.setRangeText('', a, a + cut); area.setSelectionRange(Math.max(a, c - cut), Math.max(a, c - cut)); } else { area.setRangeText('    ', a, a); area.setSelectionRange(c + 4, c + 4); } area.oninput(); };
  const newline = () => { const line = area.value.slice(lineStart(), area.selectionStart), pad = line.match(/^ */)[0]; insert(area, `\n${pad}${/:\s*(#.*)?$/.test(line) ? '    ' : ''}`); };
  area.addEventListener('beforeinput', (e) => {
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); newline(); }
    if (e.inputType === 'deleteContentBackward' && area.selectionStart === area.selectionEnd) { const before = area.value.slice(lineStart(), area.selectionStart); if (/^( {4})+$/.test(before)) { e.preventDefault(); const c = area.selectionStart; area.setRangeText('', c - 4, c, 'end'); area.oninput(); } }
  });
  area.onkeydown = (e) => { if (e.key === 'Tab') { e.preventDefault(); shift(e.shiftKey); } };
  wireSymbols((k) => { area.focus(); k === 'tab' ? shift(false) : k === 'untab' ? shift(true) : insert(area, k); });
  $('#hint').onclick = () => {
    helped = true; hints += 1; keep(id, stage, { code: area.value, helped });
    const el = $('.say'); el.className = 'say tip';
    if (solo && hints === 1) { el.innerHTML = `<b>This is: ${esc(lessonById[p.id].title)}</b><p>${esc(nick[p.id])}.</p><small>Press Hint again for the plan.</small>`; el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    el.innerHTML = hints === (solo ? 2 : 1) ? `<b>The plan in words</b><ul>${p.blocks.map((b) => `<li style="--in:${b.indent}">${esc(b.words)}</li>`).join('')}</ul><small>Press Hint again to see the code.</small>` : `<b>One way to write it</b><pre>${paint(solution(p))}</pre>`;
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('#run').onclick = (e) => runCode({ id, stage, source: area.value, day, helped: () => helped, button: e.currentTarget, onError: (n) => { bad = n; sync(); } });
}

// ---------- find the pattern
function spotScreen(day) {
  const TOTAL = day === null ? 8 : 6;
  const learned = new Set(lessons.filter((l) => store.stageDone(l.id, 'learn')).map((l) => l.id));
  // With only a few lessons learned, a small pool would give the answer away. So use every pattern until three are known.
  const deck = store.dealCards(learned.size >= 3 ? cards.filter((c) => learned.has(c.id)) : cards, TOTAL);
  let at = 0, right = 0, run = 0, best = 0; const missed = [];
  const card = () => {
    const c = deck[at], options = mixed([c.id, ...c.rivals]);
    page({ progress: at / TOTAL, cls: 'spot', body: `<p class="kicker">Which pattern solves this?${run > 1 ? `<span class="run">${run} in a row</span>` : ''}</p><article class="card">${explain(esc(c.prompt).replace(/«(.+?)»/g, '<mark>$1</mark>'))}</article><div class="grid">${options.map((o, i) => `<button class="option" data-o="${o}"><i>${i + 1}</i>${icon(o)}<b>${esc(lessonById[o].title)}</b><small>${esc(nick[o])}</small></button>`).join('')}</div><div class="say" aria-live="polite"></div>`, footer: '<button class="main" disabled>Continue</button>' });
    const next = () => { at += 1; at < TOTAL ? card() : over(); };
    $('footer .main').onclick = next;
    $$('.option').forEach((b) => { b.onclick = () => {
      const ok = b.dataset.o === c.id;
      store.recordSpot(c.id, ok);
      if (ok) { right += 1; run += 1; best = Math.max(best, run); buzz(15); } else { run = 0; missed.push(c); shake(b); b.classList.add('wrong'); }
      $(`[data-o="${c.id}"]`).classList.add('right');
      $$('.option').forEach((o) => { o.disabled = true; });
      $('.card').classList.add('lit');
      say(ok ? 'good' : 'bad', ok ? 'Yes.' : `It is ${lessonById[c.id].title}.`, c.why);
      const main = $('footer .main'); main.disabled = false; main.focus({ preventScroll: true });
    }; });
    keys = (e) => { const b = $$('.option')[Number(e.key) - 1]; if (b && !b.disabled) { b.click(); return true; } if (e.key === 'ArrowRight' && !$('footer .main').disabled) { next(); return true; } return false; };
  };
  const over = () => {
    const before = store.level().n, earned = store.finishSpot(right, TOTAL, best);
    const all = day === null ? false : store.finishDaily(day);
    const items = store.daily().items, left = items.findIndex((i) => !i.done), weak = missed[0];
    celebrate({
      art: `<div class="score"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="ok" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${(100 * right) / TOTAL} 100"/></svg><b>${right}<small>of ${TOTAL}</small></b></div>`,
      title: all ? 'Done for today' : right === TOTAL ? 'All of them' : best > 2 ? `${best} in a row` : 'Round over',
      line: weak ? `Worth another look: ${lessonById[weak.id].title}.` : 'Nothing missed.',
      earned, up: store.level().n > before, burst: all || right === TOTAL,
      main: day !== null ? (all ? ['Home', ''] : ['Next', pathFor(items[left], left)]) : ['Play again', 'spot'],
    });
    if (weak && day === null) wonLink(`Open ${lessonById[weak.id].title}`, `lesson/${weak.id}`);
  };
  card();
}

// ---------- settings
let installer = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; $('#install')?.removeAttribute('hidden'); });
function settingsScreen() {
  const done = lessons.reduce((n, l) => n + store.countDone(l.id), 0);
  page({ title: 'Settings', cls: 'settings', body: `
    <label class="set"><div><b>Rest on Sunday</b><small>A free Sunday never breaks your streak.</small></div><input type="checkbox" id="rest" ${store.state.restSunday ? 'checked' : ''}/></label>
    <button class="set" id="mode"><div><b>${store.state.mode === 'practice' ? 'Only practice' : 'Teach me'}</b><small>Change how you train.</small></div>${I.next}</button>
    <button class="set" id="code"><div><b>Save code</b><small>Take your progress to another phone.</small></div>${I.next}</button>
    <button class="set" id="install" ${installer ? '' : 'hidden'}><div><b>Install the app</b><small>Its own icon and window.</small></div>${I.next}</button>
    <button class="set" id="offline" ${PACKAGED ? 'hidden' : ''}><div><b>Save all videos</b><small id="offnote">About 40 MB. Then everything works offline.</small></div>${I.next}</button>
    <div class="set"><div><b>${store.state.xp} XP</b><small>${done} of ${lessons.length * 4} stages done</small></div></div>
    <button class="set danger" id="reset"><div><b>Start over</b><small>Deletes your progress on this device.</small></div></button>
    <p class="under">Your progress stays on this device. LeetQuest is an independent learning project. It is not affiliated with, endorsed by, or connected to LeetCode.</p>` });
  $('#mode').onclick = () => go('mode');
  $('#code').onclick = () => go('code');
  $('#rest').onchange = (e) => { store.state.restSunday = e.target.checked; store.save(); };
  $('#install').onclick = async () => { await installer?.prompt(); installer = null; $('#install').hidden = true; };
  $('#offline').onclick = async () => {
    const note = $('#offnote'), urls = lessons.flatMap((l) => [1, 2, 3, 4].map((n) => clipUrl(l.id, n)));
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) { note.textContent = 'Not possible here yet. Reload the app once and try again.'; return; }
    $('#offline').disabled = true; let n = 0;
    try { for (const u of urls) { const r = await fetch(u); if (!r.ok) throw new Error(u); await r.blob(); note.textContent = `${++n} of ${urls.length} saved`; } note.textContent = 'All videos are saved.'; } catch { note.textContent = `Stopped at ${n} of ${urls.length}. Tap to continue.`; $('#offline').disabled = false; }
  };
  let sure = false;
  $('#reset').onclick = () => { if (!sure) { sure = true; $('#reset small').textContent = 'Tap again to delete everything. This cannot be undone.'; $('#reset').classList.add('sure'); return; } store.reset(); go(''); };
}

// ---------- save codes
function codeScreen() {
  const code = store.saveCode(), empty = !store.state.xp && lessons.every((l) => !store.countDone(l.id));
  page({ title: 'Save code', exit: store.state.mode ? 'settings' : '', cls: 'codes', body: `
    ${empty ? '<p>You have no progress here yet. Your code appears when you finish something.</p>' : `<p>Your progress is inside this code. Write it down, or send it to your other phone.</p>
    <p class="savecode">${code.split('-').map((part) => `<span>${part}</span>`).join('')}</p><button class="main" id="copy">Copy the code</button>
    <p class="under">It keeps the steps you finished, your level and your streak. The code changes when you make progress.</p>`}
    <h2>Use a code</h2><p class="under">This adds to what is on this phone. Nothing gets lost.</p>
    <form><input id="enter" ${FIELD.replace('autocapitalize="off"', 'autocapitalize="characters"')} enterkeyhint="done" maxlength="24" placeholder="XXXX-XXXX-XXXX" aria-label="Save code"/><button class="main">Check</button></form><div class="say" aria-live="polite"></div>
    <details><summary>What is not in the code?</summary><ul><li>Which new problems and LeetCode problems you solved, and answers you have not finished.</li><li>Review dates. Your patterns come back two a day, from tomorrow.</li><li>The exact number for XP, and for streaks over 30 days. They are rounded down.</li></ul></details>` });
  if ($('#copy')) $('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(code); $('#copy').textContent = 'Copied'; buzz(8); } catch { getSelection().selectAllChildren($('.savecode')); $('#copy').textContent = 'Not possible here. Write it down.'; }
  };
  const input = $('#enter'); input.oninput = () => say('', '');
  $('form').onsubmit = (e) => {
    e.preventDefault();
    const saved = store.readCode(input.value);
    if (saved.problem) { shake(input); return say('bad', 'That is not a code.', saved.problem); }
    input.blur();
    const n = Object.values(saved.levels).filter(Boolean).length, full = Object.values(saved.levels).filter((x) => x === 4).length;
    say('good', 'This code holds:', `${n} ${n === 1 ? 'pattern' : 'patterns'} started, ${full} finished, level ${Math.floor(saved.xp / 100) + 1}, ${saved.streak} ${saved.streak === 1 ? 'day' : 'days'} in a row.`);
    const add = document.createElement('button'); add.className = 'main'; add.textContent = 'Add it to this phone'; $('.say').append(add);
    add.onclick = () => { if (store.useCode(saved)) { buzz(15); go(''); } else say('tip', 'Nothing new.', 'This phone already has all of it.'); };
    add.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
}

if ('serviceWorker' in navigator && !PACKAGED) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Offline mode is off:', e.message));
// Used by the Android app. Back closes what is open, then goes back a screen; on the home screen it says no.
window.goBack = () => {
  const open = $('.meaning'), sheet = $('.sheet');
  if (open) open.remove(); else if (sheet) closeSheet(); else if (app.classList.contains('home') || app.classList.contains('first')) return false; else if (app.classList.contains('won') || history.length < 2) go('', { replace: true }); else history.back();
  return true;
};
// Reopened on a new day: show the new plan.
let shownDay = store.dayKey();
window.woke = () => { if (shownDay !== store.dayKey()) { shownDay = store.dayKey(); if (app.classList.contains('home')) home(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) window.woke(); });
// iPhones slide the keyboard over the page instead of making room, so shrink the app to what is visible.
const seen = window.visualViewport;
if (seen && APPLE) seen.addEventListener('resize', () => { app.style.height = seen.scale === 1 && seen.height < innerHeight - 80 ? `${seen.height}px` : ''; scrollTo(0, 0); });
route();
