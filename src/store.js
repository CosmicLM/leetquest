// Progress, XP, streak and the daily plan. Everything stays on this device.
import { lessons } from './content.js';
import { extrasOf, problemById, solution } from './problems.js';
import { piecesIn } from './py.js';
import { makeCode, readCode } from './code.js';
import { leetOf } from './leet.js';

export const STAGES = ['learn', 'build', 'fill', 'write'];
const XP = { learn: 10, build: 20, fill: 30, write: 50, spot: 10 };
const GAPS = [1, 3, 7, 14, 30]; // days until the next review
const KEY = 'leetquest-v2';

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const isSunday = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getDay() === 0; };

// mode: 'learn' (step by step) or 'practice' (only problems, without help). null means not chosen yet.
const blank = () => ({ mode: null, practiced: {}, xp: 0, stages: {}, review: {}, daily: null, finished: [], restSunday: true, basics: false, py: {}, solved: {}, leet: {}, spot: {}, best: 0, drafts: {}, place: {} });
export let state = load();

function load() {
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const now = read(KEY);
  // Saved by an older version: keep everything, and go on learning as before.
  if (now) return { ...blank(), ...now, mode: now.mode || (now.xp || Object.keys(now.stages || {}).length ? 'learn' : null) };
  // First start after the website version: a cleared lesson counts as learned. Its coding stages are new.
  const fresh = blank();
  for (const [id, v] of Object.entries(read('leetquest-progress') || {})) if (v?.done) { fresh.stages[id] = { learn: dayKey() }; fresh.mode = 'learn'; }
  return fresh;
}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: play on without saving */ } };
export const reset = () => { state = blank(); save(); };

export const stageDone = (id, stage) => Boolean(state.stages[id]?.[stage]);
export const countDone = (id) => STAGES.filter((s) => stageDone(id, s)).length;
export const nextStage = (id) => STAGES.find((s) => !stageDone(id, s));
export const currentLesson = () => lessons.find((l) => countDone(l.id) > 0 && nextStage(l.id)) || lessons.find((l) => nextStage(l.id)) || lessons[0];
export const level = () => ({ n: Math.floor(state.xp / 100) + 1, into: state.xp % 100 });

/** Records a finished stage and returns the XP earned. Help halves XP and brings the review back tomorrow. */
export function finishStage(key, stage, { helped = false } = {}, today = dayKey()) {
  const id = key.split('~')[0], extra = key !== id;
  const again = extra ? Boolean(state.solved[key]?.[stage]) : stageDone(id, stage);
  const earned = Math.round(XP[stage] * (again ? 0.5 : 1) * (helped ? 0.5 : 1));
  if (!extra) (state.stages[id] ||= {})[stage] = state.stages[id][stage] || today;
  if (stage !== 'learn') { const s = (state.solved[key] ||= { n: 0 }); s.n += 1; s[stage] = today; }
  if (stage !== 'learn') {
    const r = state.review[id];
    const due = !r || r.due <= today;
    const step = helped || !r ? 0 : due ? Math.min(r.step + 1, GAPS.length - 1) : r.step;
    if (due || helped) state.review[id] = { step, due: addDays(today, GAPS[step]) };
  }
  state.xp += earned;
  save();
  return earned;
}

/** The hardest stage you have reached. New problems start there. */
export const reach = (id) => (state.mode === 'practice' ? 'write' : null) || ['write', 'fill', 'build'].find((s) => stageDone(id, s)) || 'build';
/** The problem you have solved least often. New ones win, so a review is not the same answer again. */
export const freshProblem = (id) => [...extrasOf(id).map((p) => p.key), id].map((key, i) => ({ key, i, n: state.solved[key]?.n ?? (key === id ? 1 : 0) })).sort((a, b) => a.n - b.n || a.i - b.i)[0].key;
export const setMode = (mode) => { state.mode = mode; save(); };

// ---------- practice mode
const POOL = Object.keys(problemById).filter((key) => key !== 'constraints~2'); // that one only works as part of its lesson
/** Mixed problems: a different pattern each, the least practised first, and one you have not solved if there is any. */
export function pickPractice(count, skip = [], random = Math.random) {
  const rank = (list, n) => list.map((x) => ({ x, n: n(x), r: random() })).sort((a, b) => a.n - b.n || a.r - b.r).map((o) => o.x);
  return rank(lessons.map((l) => l.id).filter((id) => !skip.includes(id)), (id) => state.practiced[id] || 0).slice(0, count).map(freshPractice);
}
const freshPractice = (id) => POOL.filter((k) => k.split('~')[0] === id).map((key) => ({ key, n: state.solved[key]?.n || 0, r: Math.random() })).sort((a, b) => a.n - b.n || a.r - b.r)[0].key;
/** The problem outside the daily plan. It stays the same until it is solved. */
export function openPractice() {
  if (!problemById[state.place.practice]) { state.place.practice = pickPractice(1, (state.daily?.items || []).filter((i) => i.stage === 'practice' && !i.done).map((i) => i.id))[0]; save(); }
  return state.place.practice;
}
/** Solved without a hint, the pattern counts as known. With a hint, it comes back tomorrow. */
export function finishPractice(key, { helped = false } = {}, today = dayKey()) {
  const id = key.split('~')[0], again = Boolean(state.solved[key]?.write), r = state.review[id];
  const earned = Math.round(XP.write * (again ? 0.5 : 1) * (helped ? 0.5 : 1));
  const s = (state.solved[key] ||= { n: 0 }); s.n += 1; s.write = today;
  state.practiced[id] = (state.practiced[id] || 0) + 1;
  if (!helped) { STAGES.forEach((stage) => { (state.stages[id] ||= {})[stage] ||= today; }); state.basics = true; }
  if (helped || !r || r.due <= today) setReview(id, helped ? 0 : r ? Math.min(r.step + 1, GAPS.length - 1) : 1, today);
  if (state.place.practice === key) delete state.place.practice;
  state.xp += earned; save();
  return earned;
}
export const learnPiece = (piece) => { state.py[piece] = dayKey(); save(); };
export const addXp = (n) => { state.xp += n; save(); };

const setReview = (id, step, today) => { state.review[id] = { step, due: addDays(today, GAPS[step]) }; };
/** How a real LeetCode problem went. That decides when the pattern comes back. */
export function recordLeet(p, result, today = dayKey()) {
  const before = state.leet[p.slug], step = state.review[p.id]?.step ?? 0;
  state.leet[p.slug] = { result, date: today, due: result === 'alone' ? null : addDays(today, result === 'help' ? 7 : 3) };
  setReview(p.id, result === 'alone' ? Math.min(step + 1, GAPS.length - 1) : result === 'help' ? 1 : 0, today);
  const earned = Math.round({ alone: 60, help: 30, stuck: 15 }[result] * (before?.result === 'alone' ? 0.5 : 1));
  state.xp += earned; save();
  return earned;
}
/** The next real problem worth trying: you can write the pattern, and it is new or due again. */
export function nextLeet(only = null, today = dayKey()) {
  for (const l of lessons) if ((!only || l.id === only) && stageDone(l.id, 'write')) for (const p of leetOf(l.id)) { const s = state.leet[p.slug]; if (!s || (s.due && s.due <= today)) return p; }
  return null;
}

/** Today's plan. Practice: three mixed problems, up to two of them reviews. Learn: up to two reviews, the next new stage, then a short find-the-pattern round. */
export function daily(today = dayKey()) {
  const mode = state.mode || 'learn';
  if (state.daily?.date === today && state.daily.v === 2 && ((state.daily.mode || 'learn') === mode || state.finished.includes(today))) return state.daily;
  const due = Object.entries(state.review).filter(([, r]) => r.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, 2);
  if (mode === 'practice') {
    const back = due.map(([id]) => ({ id, key: freshPractice(id), stage: 'practice', review: true, done: false }));
    const more = pickPractice(3 - back.length, back.map((i) => i.id)).map((key) => ({ id: key.split('~')[0], key, stage: 'practice', done: false }));
    state.daily = { v: 2, mode, date: today, items: [...back, ...more] };
    save();
    return state.daily;
  }
  const items = due.map(([id]) => ({ id, key: freshProblem(id), stage: reach(id), review: true, done: false }));
  const lesson = lessons.find((l) => countDone(l.id) > 0 && nextStage(l.id) && !due.some(([id]) => id === l.id)) || lessons.find((l) => nextStage(l.id) && !due.some(([id]) => id === l.id));
  if (lesson) items.push({ id: lesson.id, stage: nextStage(lesson.id), done: false });
  if (!state.basics) items.unshift({ stage: 'basics', done: false });
  // Naming patterns is only guessing until you have seen a few.
  if (lessons.filter((l) => stageDone(l.id, 'learn')).length >= 3) items.push({ stage: 'spot', done: false });
  state.daily = { v: 2, mode, date: today, items };
  save();
  return state.daily;
}
export function finishDaily(index, today = dayKey()) {
  const plan = daily(today);
  if (plan.items[index]) plan.items[index].done = true;
  const complete = plan.items.every((i) => i.done);
  if (complete && !state.finished.includes(today)) state.finished.push(today);
  save();
  return complete;
}

/** Days in a row. A rest Sunday never breaks it, and today only counts once it is finished. */
export function streak(today = dayKey()) {
  const done = new Set(state.finished);
  let day = done.has(today) ? today : addDays(today, -1);
  let n = 0;
  for (;;) {
    if (done.has(day)) n += 1;
    else if (!(state.restSunday && isSunday(day))) return n;
    day = addDays(day, -1);
  }
}
/** The furthest stage of each pattern, as a number from 0 to 4. */
const levels = () => Object.fromEntries(lessons.map((l) => [l.id, STAGES.findLastIndex((s) => stageDone(l.id, s)) + 1]));
export const saveCode = (today = dayKey()) => makeCode({ levels: levels(), streak: streak(today), xp: state.xp });
export { readCode };
/** Adds what a code holds to this device. Nothing here is ever lowered or removed. */
export function useCode({ levels: saved, streak: days, xp }, today = dayKey()) {
  const have = levels(), gained = lessons.filter((l) => saved[l.id] > have[l.id]);
  for (const { id } of gained) {
    STAGES.slice(0, saved[id]).forEach((s) => { (state.stages[id] ||= {})[s] ||= today; });
    if (saved[id] > 1) piecesIn(solution(problemById[id])).forEach((p) => { state.py[p.id] ||= today; });
  }
  // The code has no review dates. Two patterns a day come back, starting tomorrow.
  gained.filter(({ id }) => saved[id] > 1 && !state.review[id]).forEach(({ id }, i) => { state.review[id] = { step: saved[id] === 4 ? 1 : 0, due: addDays(today, 1 + Math.floor(i / 2)) }; });
  const longer = days > streak(today), more = xp > state.xp;
  if (longer) for (let day = state.finished.includes(today) ? today : addDays(today, -1); streak(today) < days; day = addDays(day, -1)) if (!state.finished.includes(day) && !isRest(day)) state.finished.push(day);
  if (more) state.xp = xp;
  if (gained.length || longer || more) { state.basics = true; if (!state.finished.includes(today)) state.daily = null; }
  save();
  return gained.length > 0 || longer || more;
}

export const isRest = (today = dayKey()) => state.restSunday && isSunday(today);
export function week(today = dayKey()) {
  const [y, m, d] = today.split('-').map(Number);
  const monday = addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
  return [...'MTWTFSS'].map((letter, i) => { const key = addDays(monday, i); return { letter, done: state.finished.includes(key), today: key === today, rest: state.restSunday && i === 6 }; });
}

/** Picks cards you miss, or have not seen, more often. Never the same pattern twice in a row. */
export function dealCards(cards, n, random = Math.random) {
  const pool = cards.map((card) => { const s = state.spot[card.id] || { right: 0, seen: 0 }; return { card, weight: 1 + 4 * (1 - (s.right + 1) / (s.seen + 2)) }; });
  const out = [];
  while (out.length < n && pool.length) {
    const open = pool.filter((p) => p.card.id !== out.at(-1)?.id);
    const from = open.length ? open : pool;
    let at = random() * from.reduce((sum, p) => sum + p.weight, 0);
    const pick = from.find((p) => (at -= p.weight) <= 0) || from.at(-1);
    out.push(pick.card);
    pool.splice(pool.indexOf(pick), 1);
  }
  return out;
}
export function finishBasics() {
  const earned = state.basics ? 5 : 20;
  state.basics = true; state.xp += earned; save();
  return earned;
}
export function recordSpot(id, right) {
  const s = (state.spot[id] ||= { right: 0, seen: 0 });
  s.seen += 1; if (right) { s.right += 1; state.xp += 2; }
  save();
}
export function finishSpot(score, total, bestRun) {
  state.best = Math.max(state.best, bestRun);
  state.xp += XP.spot; save();
  return XP.spot + score * 2;
}
