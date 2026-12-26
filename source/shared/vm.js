// ---- Shared by the redesigns: ready-to-draw data, so a screen never has to work anything out itself.
// Everything here only READS the app's state. Names are plain text: always esc() them before putting them in HTML.
TROPHIES.forEach(t => { t[1] = icon("t-" + t[0]); });          // drawn icons instead of emoji
PLAY = icon("play"); CLOCK = icon("clock"); LOCK = icon("lock");

const unitWord = (u, n) => isTime(u) ? "s" : n === 1 ? " rep" : " reps";
const today0 = () => startOfDay(Date.now());
const trainedToday = tid => state.logs.some(l => l.tr === tid && startOfDay(l.t) === today0());

// One step of one ladder
function stepInfo(tid, i) {
  const t = T[tid], s = step(tid, i), timed = isTime(s.unit), side = isSide(s.unit), m = mastery(tid, i), st = statusOf(tid, i), lk = lockedBy(tid);
  const nt = st === "cur" && !m.ready ? nextTarget(tid, i) : null, worth = stepXp(tid, i);
  return {
    tid, i, n: i + 1, of: t.steps.length, name: s.name, ladder: t.name, group: t.group,
    status: st,                                    // "done" | "cur" | "todo"
    last: i === t.steps.length - 1,                // the ladder's final skill
    locked: st !== "done" && lk ? { tid: lk[0], ladder: T[lk[0]].name, step: step(lk[0], lk[1]).name, n: lk[1] + 1 } : null,
    sets: s.sets, target: s.target, timed, side, goal: `${s.sets} × ${s.target}${timed ? "s" : ""}`,      // "3 × 15", "3 × 30s"
    goalWords: `${s.sets} × ${s.target}${timed ? " sec" : s.target === 1 ? " rep" : " reps"}${side ? " each side" : ""}`,
    goalHtml: requirement(s),                      // a full sentence with <b> tags, safe HTML
    cues: s.cues, video: watchUrl(s.name), level: LEVEL[tid][i], tier: tierOf(LEVEL[tid][i]), eta: etaText(tid, i), etaFromHere: etaFromCurrent(tid, i),
    pct: Math.round(m.pct * 100), best: m.best, ready: m.ready && st === "cur", msg: m.msg,               // best: your best session's sets, padded with 0
    aim: nt ? { last: nt.last, goal: nt.goal } : null,
    xpWorth: worth, xpGot: st === "done" ? worth : st === "cur" ? Math.round(PART * worth * stepQ(tid, i)) : 0, xpMaster: masterGain(tid, i),
    next: i + 1 < t.steps.length ? step(tid, i + 1).name : null,
    doneToday: trainedToday(tid), history: state.logs.filter(l => l.tr === tid && l.st === i).slice(-12).map(l => ({ t: l.t, top: Math.max(...l.sets), sets: l.sets })),
  };
}
// One ladder, with its steps
function ladder(tid) {
  const t = T[tid], n = t.steps.length, L = Math.min(lvl(tid), n), lk = lockedBy(tid);
  return { id: tid, name: t.name, short: { hspu: "HSPU", pike: "Pike", shoulder: "Shoulders" }[tid] || t.name, group: t.group, n, level: L, complete: L >= n, pct: L / n, basic: !!t.basic,
    locked: lk ? { tid: lk[0], ladder: T[lk[0]].name, step: step(lk[0], lk[1]).name, n: lk[1] + 1 } : null,
    parent: t.prereq ? { tid: t.prereq[0], i: t.prereq[1] } : null,                                       // where this ladder branches off
    unlocks: TRACKS.filter(x => x.prereq && x.prereq[0] === tid).map(x => ({ tid: x.id, name: x.name, i: x.prereq[1] })),
    cur: Math.min(L, n - 1), goalName: goalName(tid) };
}
const ladders = () => TRACKS.map(t => ladder(t.id));

// Today: the plan's session, a rest day, or your own routine when there is no plan
function sessionToday() {
  const p = planToday(), has = p && p.length, swap = state.plan && !planEquip(state.plan).includes("par");
  const items = (has ? p : state.routine.filter(id => T[id]).map(id => planItem(id, T[id].name, "own")))
    .map(it => ({ ...stepInfo(it.id, it.i), why: it.why, kind: it.kind, rest: it.rest, complete: lvl(it.id) >= T[it.id].steps.length, swap: swap ? parSwap(it.id, it.i) : "" }));
  const left = items.filter(x => !x.doneToday && !x.complete), ids = items.map(x => x.tid);
  const nextDay = state.plan ? DAY_NAMES[[...state.plan.days].sort((a, b) => a - b).find(d => d > todayIdx()) ?? Math.min(...state.plan.days)] : null;
  return { kind: has ? "plan" : state.plan ? "rest" : "free", day: DAY_NAMES[todayIdx()], minutes: state.plan ? state.plan.minutes : Math.max(15, items.length * 10), goal: state.plan ? goalName(state.plan.goals[0]) : null,
    items, done: items.filter(x => x.doneToday).length, total: items.length, next: left[0] || null, finished: items.length > 0 && !left.length, nextDay,
    warmMin: flowMins("warm", ids), coolMin: flowMins("cool", ids) };
}
// Monday to Sunday of this week
function weekStrip() {
  const mon = xpState().wk, td = todayIdx();
  return DAY_SHORT.map((short, d) => { const x = new Date(mon); x.setDate(x.getDate() + d); const t = x.getTime();
    return { d, short, name: DAY_NAMES[d], date: x.getDate(), today: d === td, past: d < td, planned: !!state.plan && state.plan.days.includes(d), trained: trainedOn(t), skip: (state.skips || {})[t] || null }; });
}
function totals() {
  const R = rankInfo(), wk = xpState().wk, ls = state.logs.filter(l => l.t >= wk && T[l.tr]);
  return { level: R.n, rank: R.name, xpInto: R.into, xpNeed: R.need, xpPct: R.into / R.need, xpWeek: R.week, xpTotal: R.x, repStage: REP_STAGES[repStage()][1], repNext: (REP_STAGES[repStage() + 1] || [null])[0],
    mastered: TRACKS.reduce((n, t) => n + Math.min(lvl(t.id), t.steps.length), 0), steps: total, streak: streak(), daysWeek: new Set(ls.map(l => startOfDay(l.t))).size, setsWeek: ls.reduce((n, l) => n + l.sets.length, 0) };
}
// how far each muscle group has come: share of its XP you've earned, 0 to 1
function groupStats() {
  return GROUPS.slice(1).map(g => { let got = 0, all = 0;
    TRACKS.filter(t => t.group === g).forEach(t => t.steps.forEach((_, i) => { const v = stepXp(t.id, i); all += v; if (i < lvl(t.id)) got += v; else if (i === lvl(t.id)) got += PART * v * stepQ(t.id, i); }));
    return { group: g, got: Math.round(got), all: Math.round(all), pct: got / all }; });
}
// XP per ladder, biggest first
function xpRows() {
  return TRACKS.map(t => { let got = 0, all = 0;
    t.steps.forEach((_, i) => { const v = stepXp(t.id, i); all += v; if (i < lvl(t.id)) got += v; else if (i === lvl(t.id)) got += PART * v * stepQ(t.id, i); });
    return { tid: t.id, name: t.name, group: t.group, got: Math.round(got), all: Math.round(all) }; }).sort((a, b) => b.got - a.got || a.all - b.all);
}
// the steps closest to being mastered, up to three
const closest = () => (nextUnlock() || []).map(N => ({ ...stepInfo(N.tid, N.i), tag: N.tag }));
const challengeInfo = () => { const C = funState().challenge; return { name: C.name, have: C.have, need: C.need, done: C.done, daysLeft: C.left }; };
const trophyList = () => { const F = funState(); return TROPHIES.map(t => { const [have, need] = t[4](F); return { id: t[0], icon: t[1], name: t[2], how: t[3], have, need, got: have >= need }; }); };

// Plan tab
const planDays = () => { const w = buildWeek(state.plan); return weekStrip().map(x => ({ ...x, items: (w[x.d] || []).map(it => ({ ...stepInfo(it.id, it.i), why: it.why, kind: it.kind, rest: it.rest })) })); };
const goalInfo = () => state.plan.goals.map((g, k) => { const L = ladder(g); return { ...L, main: k === 0, eta: goalEta(g, state.plan.days.length), now: L.complete ? null : step(g, L.cur).name }; });
function trainInfo() {
  const c = trainCfg(), K = state.plan ? keptDays() : { have: 0, need: 0 }, clash = inOff(toMin(c.at), c);
  return { ...c, kept: K.have, of: K.need, clash, at12: fmtAt(c.at), off12: [fmtAt(c.offFrom), fmtAt(c.offTo)],
    text: !c.lock ? "The app won't lock on training days." : clash ? "Your training time is inside your off hours, so the lock won't start. Change one of them. Being sick or hurt always lets you out."
      : `On training days the app locks at ${fmtAt(c.at)} until you log one set, and never between ${fmtAt(c.offFrom)} and ${fmtAt(c.offTo)}. Being sick or hurt always lets you out.` };
}

// Log tab
function weekTiles() {
  const start = xpState().wk, X = xpState();
  const tally = (a, b) => { const ls = state.logs.filter(l => l.t >= a && l.t < b && T[l.tr] && T[l.tr].steps[l.st]); let reps = 0, secs = 0;
    ls.forEach(l => { const sum = l.sets.reduce((n, v) => n + v, 0); if (isTime(T[l.tr].steps[l.st][3])) secs += sum; else reps += sum; });
    return { days: new Set(ls.map(l => startOfDay(l.t))).size, sets: ls.reduce((n, l) => n + l.sets.length, 0), reps, secs, steps: (state.done || []).filter(d => d.t >= a && d.t < b).length }; };
  const now = tally(start, Infinity), was = tally(start - 7 * 864e5, start); now.xp = Math.max(0, X.week); was.xp = Math.max(0, X.lastWeek);
  const f = s => s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
  return [["days", "day trained", "days trained"], ["sets", "set", "sets"], ["reps", "rep", "reps"], ["secs", "in holds", "in holds", f], ["steps", "step mastered", "steps mastered"], ["xp", "XP earned", "XP earned"]]
    .map(([k, one, many, fmt = String]) => ({ key: k, value: fmt(now[k]), label: now[k] === 1 ? one : many, diff: now[k] - was[k], diffText: now[k] === was[k] ? "same as last week" : `${now[k] > was[k] ? "+" : "−"}${fmt(Math.abs(now[k] - was[k]))} vs last week` }));
}
// what got stronger in the last 4 weeks
function strengthRows() {
  const from = Date.now() - 28 * 864e5, best = {};
  state.logs.forEach(l => { if (!T[l.tr] || !T[l.tr].steps[l.st] || !l.sets.length) return;
    const b = best[l.tr + ":" + l.st] ||= { tid: l.tr, i: l.st, old: 0, now: 0 }, v = Math.max(...l.sets), k = l.t < from ? "old" : "now"; b[k] = Math.max(b[k], v); });
  const row = o => ({ ...o, name: step(o.tid, o.i).name, group: T[o.tid].group });
  const up = Object.values(best).filter(b => b.old && b.now > b.old).sort((a, b) => b.now / b.old - a.now / a.old).slice(0, 4).map(b => row({ ...b, mastered: false, unit: isTime(step(b.tid, b.i).unit) ? "s" : " reps" }));
  const done = (state.done || []).filter(d => d.t >= from && T[d.tr] && T[d.tr].steps[d.st]).slice(-4).reverse().map(d => row({ tid: d.tr, i: d.st, mastered: true }));
  return [...done, ...up];
}
// 16 weeks, Sunday first, oldest first: draw it 7 rows high, column by column
function heatCells() {
  const counts = {}; state.logs.forEach(l => { const d = startOfDay(l.t); counts[d] = (counts[d] || 0) + l.sets.length; });
  const td = new Date(today0()), end = new Date(td); end.setDate(end.getDate() + (6 - end.getDay())); const a = new Date(end); a.setDate(a.getDate() - 16 * 7 + 1); const out = [];
  for (const d = new Date(a); d <= end; d.setDate(d.getDate() + 1)) { const k = d.getTime(), n = counts[k] || 0; out.push({ t: k, sets: n, lv: !n ? 0 : n < 4 ? 1 : n < 8 ? 2 : n < 13 ? 3 : 4, today: k === td.getTime(), future: k > td.getTime(), label: `${d.toLocaleDateString()}: ${n} sets` }); }
  return out;
}
// logged sessions by day, newest first
function historyDays() {
  const by = {}; [...state.logs].sort((a, b) => b.t - a.t).slice(0, 150).forEach(l => { if (T[l.tr] && T[l.tr].steps[l.st]) (by[dayKey(l.t)] ||= []).push(l); });
  return Object.entries(by).map(([day, ls]) => ({ day, items: ls.map(l => ({ id: l.id, sets: l.sets, hit: hitTarget(l.tr, l.st, l.sets), ...(({ tid, i, name, ladder, group, goal, timed }) => ({ tid, i, name, ladder, group, goal, timed }))(stepInfo(l.tr, l.st)) })) }));
}

// ---- Screens: which element shows, and what draws it. renderTop() is an extra hook for a header; a design may leave it out.
const VIEWS = ["tree", "today", "plan", "log"];
function renderTop() {}
function renderHero() { render(); }                            // data-xp flips xpOpen and calls this, so the XP list can live on any screen
function render() {
  keepScroll(() => {
    document.querySelectorAll("[role=tab][data-view]").forEach(b => b.setAttribute("aria-selected", b.dataset.view === view));
    VIEWS.forEach(v => { const el = $("view-" + v); if (el) el.hidden = v !== view; });
    document.documentElement.dataset.view = view;
    xpCheck(); renderTop();
    if (view === "tree") renderTree();
    if (view === "today") renderToday();
    if (view === "plan") renderPlan();
    if (view === "log") renderLog();
    renderLadder(); renderPanel();
  });
  renderRep(); restoreDrafts(); lockCheck(); syncLayers();
}

// ---- Poses: the joints of a step's figure, so each design can draw its own athlete on the same moves.
// frames: joint positions (S shoulder, P hip, H head, A1/L1 near arm/leg as [elbow, hand] / [knee, foot], A2/L2 the far ones or null);
// seq: the frame order of one loop, for SMIL "values"; box: a square viewBox; props: bars, boxes and walls; main: the frame that shows the move best as a still
// o.all gives every frame of the move even when it stands still (moving stays false); o.n asks for that many frames, evenly spread from start to finish
function pose(tid, i, anim = true, o = {}) {
  const e = SP[tid] && SP[tid][i]; if (!e) return null;
  const { headR = 8, pad = 10, min = 58, headAt = 0, all = false, n = 7 } = o, moving = anim && !RM && !!e.B, many = !!e.B && (moving || all);
  const frames = (many ? Array.from({ length: n }, (_, k) => between(e.A, e.B, n === 7 ? ease(k / 6) : k / Math.max(1, n - 1))) : [posed(!anim && e.B && e.ic !== "A" ? e.B : e.A)]).map(j => ({ ...j }));
  const floor = e.pr.includes(FLOOR);
  // a design with a bigger head can move it further from the shoulder; it never sinks into the floor
  if (headAt) frames.forEach(j => { const dx = j.H[0] - j.S[0], dy = j.H[1] - j.S[1], d = Math.hypot(dx, dy) || 1; j.H = [j.S[0] + dx / d * headAt, j.S[1] + dy / d * headAt]; });
  if (floor) frames.forEach(j => { j.H = [j.H[0], Math.min(j.H[1], 91 - headR)]; });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (p, r = 5) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
  frames.forEach(j => { [j.S, j.P, ...j.A1, ...j.L1, ...(j.A2 || []), ...(j.L2 || [])].forEach(p => grow(p)); grow(j.H, headR + 1); });
  const fx = [x0 - 6, x1 + 6], props = e.pr.filter(p => p !== FLOOR).map(p => { grow([p[1], p[2]], 3); grow([p[3], p[4]], 3); return p[0] === "l" ? { line: p.slice(1, 5), w: p[5] } : { rect: [p[1], p[2], p[3] - p[1], p[4] - p[2]] }; });
  if (floor) grow([x0, 92], 0);
  const side = Math.max(x1 - x0, y1 - y0, min) + pad, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // which side of the head the athlete looks to (1 or -1), for faces and headbands
  const f = frames[0], ux = f.H[0] - f.S[0], uy = f.H[1] - f.S[1], hand = f.A1[1], look = (hand[0] - f.S[0]) * -uy + (hand[1] - f.S[1]) * ux >= 0 ? 1 : -1;
  // how far the head is turned: 0 is upright; kept continuous so it never spins the long way round
  let was = null; const turn = frames.map(j => { let a = Math.atan2(j.H[1] - j.S[1], j.H[0] - j.S[0]) / DEG + 90; if (was != null) { while (a - was > 180) a -= 360; while (a - was < -180) a += 360; } return was = a; });
  return { moving, frames, main: many && e.ic !== "A" ? frames.length - 1 : 0, floor: floor ? [fx[0], fx[1]] : null, props, front: !!e.front, look, turn, box: [cx - side / 2, cy - side / 2, side, side].map(r1), seq: moving ? [0, 0, 1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1, 0] : [0] };
}
// an <animate> through one value per frame, or nothing for a still figure
const smil = (p, attr, get) => p.moving ? `<animate attributeName="${attr}" dur="3.2s" repeatCount="indefinite" values="${p.seq.map(k => get(p.frames[k], k)).join(";")}"/>` : "";
const ptList = a => a.map(q => r1(q[0]) + "," + r1(q[1])).join(" ");
// a joined-up limb through the points get(frame) returns
const limb = (p, get, attrs) => `<polyline points="${ptList(get(p.frames[0]))}" ${attrs}>${smil(p, "points", f => ptList(get(f)))}</polyline>`;
const dot = (p, get, r, attrs) => `<circle cx="${r1(get(p.frames[0])[0])}" cy="${r1(get(p.frames[0])[1])}" r="${r}" ${attrs}>${smil(p, "cx", f => r1(get(f)[0]))}${smil(p, "cy", f => r1(get(f)[1]))}</circle>`;
// anything drawn around (0,0) with "up" = the top of the head, moved and turned with the head
const onHead = (p, inner) => { const at = f => `${r1(f.H[0])} ${r1(f.H[1])}`, t = (type, v) => p.moving ? `<animateTransform attributeName="transform" type="${type}" dur="3.2s" repeatCount="indefinite" values="${p.seq.map(v).join(";")}"/>` : "";
  return `<g transform="translate(${at(p.frames[0])})">${t("translate", k => at(p.frames[k]))}<g transform="rotate(${r1(p.turn[0])})">${t("rotate", k => r1(p.turn[k]))}${inner}</g></g>`; };
