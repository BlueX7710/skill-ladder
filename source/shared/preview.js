// ---- Preview only (left out when a design ships): sample progress, screen jumps for the comparison page, and a lock you call up on demand
const DEMO = {
  lockAt: 0,
  seed() {
    const D = 864e5, now = Date.now(), at = (d, h = 18) => { const x = new Date(now); x.setDate(x.getDate() - d); x.setHours(h, 20, 0, 0); return x.getTime(); };
    let n = 0; const L = (d, tr, st, sets, h) => ({ id: "demo" + n++, t: at(d, h), tr, st, sets });
    const td = todayIdx();
    state = { ...blank(),
      levels: { push: 3, pull: 2, hs: 2, lsit: 1, legs: 3, plank: 3, dip: 2, elbow: 1, pike: 1, jump: 2, nordic: 1, back: 1, shoulder: 1, head: 1 },
      logs: [L(44, "push", 2, [10, 9, 8]), L(41, "pull", 1, [7, 6, 6]), L(40, "push", 3, [6, 6, 5]), L(38, "legs", 2, [10, 9, 9]), L(35, "plank", 2, [14, 12, 12]), L(33, "pull", 1, [9, 9, 8]), L(31, "push", 3, [8, 7, 6]), L(29, "hs", 1, [25, 20, 20]),
        L(27, "pull", 2, [8, 7, 6]), L(26, "legs", 3, [6, 5, 5]), L(24, "push", 3, [9, 8, 8]), L(22, "lsit", 1, [8, 7, 6]), L(20, "hs", 2, [18, 15, 12]), L(19, "plank", 2, [20, 18, 16]), L(17, "pull", 2, [10, 9, 8]), L(15, "push", 3, [11, 10, 9]), L(15, "legs", 3, [7, 7, 6]),
        L(13, "elbow", 1, [8, 7, 7]), L(12, "hs", 2, [22, 20, 18]), L(10, "pull", 2, [11, 10, 9]), L(9, "push", 3, [12, 11, 10]), L(8, "nordic", 1, [6, 6, 5]), L(6, "lsit", 1, [11, 10, 9]), L(6, "legs", 3, [8, 8, 7]),
        L(4, "pull", 2, [12, 11, 11]), L(4, "hs", 2, [25, 22, 20]), L(3, "plank", 3, [20, 20, 16]), L(2, "push", 3, [14, 13, 12]), L(2, "lsit", 1, [15, 13, 12]), L(1, "legs", 3, [9, 9, 8]), L(1, "hs", 2, [28, 25, 24])],
      done: [{ t: at(41), tr: "push", st: 2 }, { t: at(30), tr: "pull", st: 1 }, { t: at(28), tr: "hs", st: 1 }, { t: at(18), tr: "plank", st: 2 }, { t: at(9), tr: "jump", st: 1 }],
      plan: { goals: ["fl", "hs"], days: [0, 2, 4, 5].map(k => (td + k) % 7).sort((a, b) => a - b), minutes: 45, equip: ["bar"], created: now - 28 * D },
      train: { at: "17:00", lock: true, offFrom: "21:00", offTo: "04:00" }, games: { hop: 14, quiz: 6 }, sample: true };
    // one of today's exercises is already done, so the day opens part-way through
    const first = planToday()[0], s = step(first.id, first.i);
    state.logs.push({ id: "demo-today", t: Math.max(today0() + 6e4, now - 20 * 6e4), tr: first.id, st: first.i, sets: Array.from({ length: s.sets }, (_, k) => Math.max(1, Math.round(s.target * (.7 - k * .05)))) });
    xpCache = null; funCache = null;
    state.lvSeen = athleteLevel(xpState().x).n; state.rkSeen = rankRaw(xpState().strength); state.tSeen = funState().earned; state.chSeen = xpState().wk;
  },
  clear() { fo = null; saveFo(); clearInterval(foTick); wu = pa = null; clearInterval(flowTimer); sel = null; DEMO.lockAt = 0; if (arc) arcClose(); if (cam) closeCam();
    ["focus-host", "flow-host", "lock-host", "party-host", "arcade-host"].forEach(id => { $(id).innerHTML = ""; }); clearInterval(lockTimer); lockSkip = 0; partyQ = []; partyBusy = false; syncLayers(); },
  // other situations to check: DEMO.mode("new" | "free" | "restday" | "done" | "full")
  mode(name) {
    DEMO.clear(); const td = todayIdx();
    if (name === "new") { state = blank(); state.lvSeen = 1; state.rkSeen = 0; state.tSeen = []; } else DEMO.seed();
    if (name === "free") state.plan = null;
    if (name === "restday") state.plan.days = [1, 3].map(k => (td + k) % 7).sort((a, b) => a - b);
    if (name === "done") planToday().forEach((it, k) => { const s = step(it.id, it.i); state.logs.push({ id: "demo-d" + k, t: Date.now() - k * 6e4, tr: it.id, st: it.i, sets: Array(s.sets).fill(Math.max(1, s.target - 2)) }); });
    if (name === "full") state.levels = Object.fromEntries(TRACKS.map(t => [t.id, t.steps.length]));
    xpCache = funCache = null; state.lvSeen = athleteLevel(xpState().x).n; state.rkSeen = rankRaw(xpState().strength); state.tSeen = funState().earned; state.chSeen = xpState().wk; planDraft = null; view = "today"; ladderId = null; render(); scrollTo(0, 0);
  },
  // the same screen in every design: DEMO.go("today" | "skills" | "ladder" | "step" | "set" | "hold" | "rest" | "saved" | "warm" | "level" | "lock" | "plan" | "setup" | "log" | "arcade" | "mastered")
  go(name) {
    DEMO.clear(); planDraft = null; const tab = { skills: "tree", ladder: "tree", step: "tree", setup: "plan" }[name] || (VIEWS.includes(name) ? name : view);
    view = VIEWS.includes(tab) ? tab : "today"; ladderId = null; xpOpen = false; render(); scrollTo(0, 0);
    if (name === "ladder") openLadder("push");
    if (name === "step") { sel = { t: "push", i: 3 }; renderPanel(); }
    if (name === "set") { startFocus("push", 3); for (let k = 0; k < 9; k++) focusAction("plus"); }
    if (name === "hold") { startFocus("hs", 2); fo.acc = 17000; renderFocus(); }
    if (name === "rest") { startFocus("push", 3); fo.sets = [14]; fo.phase = "rest"; fo.restStart = Date.now() - 38000; renderFocus(); }
    if (name === "saved") { startFocus("push", 3); fo.sets = [15, 15, 15]; fo.phase = "saved"; fo.hit = true; renderFocus(); }
    if (name === "warm") { startFlow("warm", todayIds()); }
    if (name === "level") { startAssess(); assessAnswer(true); }
    if (name === "lock") { DEMO.lockAt = Date.now(); lockCheck(); }
    if (name === "setup") { planClick({ dataset: { plan: "edit" } }); scrollTo(0, 0); }
    if (name === "arcade") arcOpen(false);
    if (name === "mastered") celebrate("push", 3, 25);
  },
};
// the real rule, but it starts when the preview asks for it instead of at 17:00
function lockDue() { const d = today0(); return !!DEMO.lockAt && !state.logs.some(l => l.t >= DEMO.lockAt) && !(state.skips || {})[d] && Date.now() >= outUntil(); }
if (!state.logs.length && !Object.keys(state.levels).length) DEMO.seed();
// tells the comparison page that this design is up and running, and whether it can save progress and load its fonts there
DEMO.tell = x => { try { if (window.parent !== window) window.parent.postMessage({ app: "skill-ladder", ...x }, "*"); } catch (e) {} };
setTimeout(() => { let store = false; try { localStorage.setItem("skill-ladder-probe", "1"); store = localStorage.getItem("skill-ladder-probe") === "1"; } catch (e) {}
  DEMO.tell({ ready: true, store }); document.fonts.ready.then(() => DEMO.tell({ fonts: [...document.fonts].filter(f => f.status === "loaded").length })); }, 0);
window.addEventListener("message", e => {
  if (e.source !== window.parent || !e.data || e.data.app !== "skill-ladder") return;
  if (e.data.theme) document.documentElement.dataset.theme = e.data.theme;
  if (e.data.reset) { DEMO.seed(); save(); }
  if (e.data.mode) DEMO.mode(e.data.mode);
  if (e.data.go) { DEMO.go(e.data.go); DEMO.tell({ at: e.data.go }); }
});
