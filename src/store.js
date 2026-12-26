// Progress, XP, streak and the daily plan. Everything stays on this device.
import { lessons } from './content.js';
import { extrasOf } from './problems.js';
import { leetOf } from './leet.js';

export const STAGES = ['learn', 'build', 'fill', 'write'];
const XP = { learn: 10, build: 20, fill: 30, write: 50, spot: 10 };
const GAPS = [1, 3, 7, 14, 30]; // days until the next review
const KEY = 'leetquest-v2';

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const isSunday = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getDay() === 0; };

const blank = () => ({ xp: 0, stages: {}, review: {}, daily: null, finished: [], restSunday: true, basics: false, py: {}, solved: {}, leet: {}, spot: {}, best: 0, drafts: {}, place: {} });
export let state = load();

function load() {
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const now = read(KEY);
  if (now) return { ...blank(), ...now };
  // First start after the website version: a cleared lesson counts as learned. Its coding stages are new.
  const fresh = blank();
  for (const [id, v] of Object.entries(read('leetquest-progress') || {})) if (v?.done) fresh.stages[id] = { learn: dayKey() };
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
export const reach = (id) => ['write', 'fill', 'build'].find((s) => stageDone(id, s)) || 'build';
/** The problem you have solved least often. New ones win, so a review is not the same answer again. */
export const freshProblem = (id) => [...extrasOf(id).map((p) => p.key), id].map((key, i) => ({ key, i, n: state.solved[key]?.n ?? (key === id ? 1 : 0) })).sort((a, b) => a.n - b.n || a.i - b.i)[0].key;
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

/** Today's plan: up to two reviews, the next new stage, then a short find-the-pattern round. */
export function daily(today = dayKey()) {
  if (state.daily?.date === today && state.daily.v === 2) return state.daily;
  const due = Object.entries(state.review).filter(([, r]) => r.due <= today).sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, 2);
  const items = due.map(([id]) => ({ id, key: freshProblem(id), stage: reach(id), review: true, done: false }));
  const lesson = lessons.find((l) => countDone(l.id) > 0 && nextStage(l.id) && !due.some(([id]) => id === l.id)) || lessons.find((l) => nextStage(l.id) && !due.some(([id]) => id === l.id));
  if (lesson) items.push({ id: lesson.id, stage: nextStage(lesson.id), done: false });
  if (!state.basics) items.unshift({ stage: 'basics', done: false });
  // Naming patterns is only guessing until you have seen a few.
  if (lessons.filter((l) => stageDone(l.id, 'learn')).length >= 3) items.push({ stage: 'spot', done: false });
  state.daily = { v: 2, date: today, items };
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
