// ---- Shared by the redesigns: running screens (guided sets, warm-up, level check, lock, celebrations) as ready-to-draw data,
// and live numbers that keep themselves right whatever the layout looks like. Text from here is plain: esc() it before it goes into HTML.
view = "today";                                              // the app opens on today's workout

// ---- Screens that lie over the app. A layer is open while its host has a child; scrolling and focus behind it are switched off here,
// so a design never touches document.body.style.overflow itself.
const LAYERS = ["ladder", "panel", "lock", "cam", "focus", "flow", "arcade"];
const layerOpen = id => { const h = $(id + "-host"); return !!(h && h.firstElementChild) && !(id === "focus" && fo && fo.min); };
let layersWere = "";
function syncLayers() {
  const open = LAYERS.filter(layerOpen); document.body.style.overflow = open.length ? "hidden" : "";
  document.querySelectorAll("body > main, body > nav, body > header").forEach(e => { e.inert = open.length > 0; });
  // a layer that just opened takes the keyboard focus, so a screen reader starts inside it
  open.filter(id => !layersWere.includes(id)).slice(-1).forEach(id => { const d = $(id + "-host").querySelector("[role=dialog]"); if (d && !d.contains(document.activeElement)) { d.tabIndex = -1; d.focus({ preventScroll: true }); } });
  layersWere = open.join();
}
LAYERS.forEach(id => { const h = $(id + "-host"); if (h) new MutationObserver(syncLayers).observe(h, { childList: true }); });

// ---- One ladder as its own screen. A design draws renderLadder() into #ladder-host from ladderId, and empties the host when it is null.
// Buttons: data-ladder="push" opens it, data-ladder-close closes it. Changing tabs closes it too.
let ladderId = null;
function openLadder(tid) { ladderId = tid; renderLadder(); }
function closeLadder() { ladderId = null; renderLadder(); }
function renderLadder() { $("ladder-host").innerHTML = ""; }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.ladder) { if (sel) { sel = null; renderPanel(); } return openLadder(b.dataset.ladder); }
  if (b.hasAttribute("data-ladder-close")) return closeLadder();
  if (b.dataset.view && ladderId) closeLadder();
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && ladderId && !sel && !fo && !arc) closeLadder(); }, true);

// Scrollers marked data-keep="name" stay where they were when a screen is redrawn: keepScroll(() => { host.innerHTML = … })
// The button that had the keyboard focus gets it back too, found again by its id and data- attributes.
function keepScroll(draw) {
  const was = [...document.querySelectorAll("[data-keep]")].map(e => [e.dataset.keep, e.scrollLeft, e.scrollTop]), a = document.activeElement;
  const mark = a && a !== document.body ? [...a.attributes].filter(x => x.name === "id" || (x.name.startsWith("data-") && x.name !== "data-live")).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join("") : "";
  draw();
  was.forEach(([k, left, top]) => { const e = document.querySelector(`[data-keep="${k}"]`); if (e) e.scrollTo({ left, top, behavior: "instant" }); });
  if (mark && !a.isConnected && document.activeElement === document.body) { const n = document.querySelector(a.tagName + mark); if (n) n.focus({ preventScroll: true }); }
}
// Ask BEFORE writing a layer's HTML: true when it wasn't on show yet, or showed something else. Play the entrance and set the first scroll position only then,
// because every tap redraws the screen. Give the layer's first element data-key="…" with the same key:  const first = opening("ladder-host", ladderId);
const opening = (hostId, key = "") => { const e = $(hostId).firstElementChild; return !e || (e.dataset.key || "") !== String(key); };
// a tap next to the set sheet closes it, when the scrim carries data-f="edit-cancel"
document.addEventListener("click", e => { const s = e.target.closest(".f-scrim[data-f]"); if (s && fo) focusAction(s.dataset.f, s); });

// ---- Live numbers. In a running screen, give elements these attributes and they update themselves several times a second:
//   data-live="count"     the text: reps so far ("12"), hold time or rest left ("0:17")
//   data-live="p"         the CSS variable --p, 0 to 1: how much of the target is done (reps, hold) or how much time is left (rest, drill). Class "hit" once the target is reached.
//   data-live="xp"        the XP line, as HTML
//   data-live="total"     warm-up: time left in all, "2:05 left"
//   data-live="status"    the minimised session's status line
//   data-live="sheet" / "sheet-note" / "sheet-ok"   the number, the sentence and the confirm button of the set sheet
// onLive(text, p, hit) runs after every update, for anything a design wants to do by hand.
const live = k => document.querySelectorAll(`#focus-host [data-live~="${k}"], #flow-host [data-live~="${k}"]`);
function onLive() {}
function setLive(text, p, hit) {
  live("count").forEach(e => { if (e.textContent !== text) e.textContent = text; });
  live("p").forEach(e => { e.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4)); e.classList.toggle("hit", !!hit); });
  onLive(text, p, hit);
}
const holdMs = () => fo.acc + (fo.running ? Date.now() - fo.t0 : 0);
const restP = () => Math.max(0, (fo.restStart + fo.restDur * 1000 - Date.now()) / (fo.restDur * 1000));
function focusTick() {
  if (!fo) return;
  const s = step(fo.tid, fo.i);
  if (fo.phase === "work" && fo.running && !fo.beeped && elapsed() >= s.target) { fo.beeped = true; beep(); saveFo(); }
  if (fo.phase === "rest" && restLeft() <= 0) { restOver(`Next: set ${fo.sets.length + 1} of ${s.name}.`); fo.phase = "work"; return renderFocus(); }
  if (fo.min) { live("status").forEach(e => { e.textContent = pillStatus(); }); return; }
  if (fo.phase === "work" && fo.running) { setLive(mmss(elapsed()), holdMs() / 1000 / s.target, elapsed() >= s.target); updateXpLive(); }
  if (fo.phase === "rest") setLive(mmss(restLeft()), restP(), false);
}
function updateReps() {
  const s = step(fo.tid, fo.i);
  setLive(String(fo.cur), fo.cur / s.target, fo.cur >= s.target);
  document.querySelectorAll('#focus-host [data-f="done"]').forEach(b => { b.disabled = !fo.cur; });
  document.querySelectorAll('#focus-host [data-count-label]').forEach(b => b.setAttribute("aria-label", `Count a rep. ${fo.cur} of ${s.target} so far`));
  updateXpLive(); saveFo();
}
// the moment a set passes your best: a chime, and the class "pb" on .focus for a moment (show a .pb-flag then)
function updateXpLive() {
  const x = xpLive(); live("xp").forEach(e => { e.innerHTML = x; });
  if (!fo.pb && /^<b>\+[1-9]/.test(x)) { fo.pb = true; beep(); saveFo(); const f = document.querySelector("#focus-host .focus"); if (f) { f.classList.add("pb"); setTimeout(() => f.classList.remove("pb"), 2400); } }
}
function updateSheet() {
  const S = sheetView(); if (!S) return;
  live("sheet").forEach(e => { e.textContent = S.value; }); live("sheet-note").forEach(e => { e.textContent = S.note; });
  live("sheet-ok").forEach(b => { b.disabled = !S.value; b.textContent = S.okText; }); saveFo();
}
function warmTick() {
  if (!wu || !wu.running || wu.done) return;
  const left = wuLeft();
  if (left <= 0) { beep("hold"); return warmGo(wu.k + 1); }
  setLive(mmss(Math.ceil(left)), left / DRILLS[wu.list[wu.k]][1], false);
  live("total").forEach(e => { e.textContent = mmss(Math.ceil(wuTotal())) + " left"; });
}

// the rest timer and hold stopwatch on Today: draw renderTimer() into #timer; .clock is its text and --p on #timer its progress, 0 to 1
function renderTimerFace() { const t = $("timer"), c = t && t.querySelector(".clock"); if (c) c.textContent = mmss(clockSecs()); if (t) t.style.setProperty("--p", clockPct().toFixed(4)); }

// ---- What to draw
const isNew = () => !Object.keys(state.levels).length && !state.logs.length;                          // nothing here yet: offer Find my level first
const hasDraft = (tid, i) => Object.keys(drafts).some(k => k.startsWith(`panel:${tid}:${i}:`));       // numbers typed into the by-hand form but not logged yet
const foodInfo = () => ({ can: !!askAI, busy: fuelBusy, link: LEDGER, items: fuelToday().map((m, k) => ({ k, name: m.n, protein: Number.isFinite(m.p) ? m.p : null })) });
// the guided session (renderFocus): everything stepInfo() gives, plus where the session is
function sessionView() {
  const s = step(fo.tid, fo.i), timed = isTime(s.unit), n = fo.sets.length, work = fo.phase === "work", u = timed ? "s" : "", all = Math.max(s.sets, n + (work ? 1 : 0));
  const cur = timed ? elapsed() : fo.cur, hitAll = hitTarget(fo.tid, fo.i, fo.sets), aim = fo.aim && fo.aim.goal[n], lo = Math.max(1, s.target - 4);
  const shorts = [...fo.sets].sort((a, b) => b - a).slice(0, s.sets).filter(v => v < s.target).map(v => s.target - v), missing = Math.max(0, s.sets - n);
  return { ...stepInfo(fo.tid, fo.i),
    phase: fo.phase,                                          // "work" → "rest" → "work" … → "done" → "saved"
    min: fo.min, status: pillStatus(),                        // minimised: draw only the small bar that brings it back
    fresh: !document.querySelector("#focus-host .focus"),     // true when the screen first opens: play the entrance only then
    running: fo.running, started: timed && holdMs() > 0,      // a hold: the clock is running / has been started
    count: cur, text: fo.phase === "rest" ? mmss(restLeft()) : timed ? mmss(cur) : String(cur), p: fo.phase === "rest" ? restP() : Math.min(1, timed ? holdMs() / 1000 / s.target : cur / s.target), hit: work && cur >= s.target,
    setNo: n + 1, setsAll: all, setsDone: n,
    setList: Array.from({ length: all }, (_, k) => ({ k, value: k < n ? fo.sets[k] : null, hit: k < n && fo.sets[k] >= s.target, state: k < n ? "done" : k === n && work ? "now" : "todo" })),
    aimNow: aim ? { goal: aim, last: fo.aim.last[n] ?? null } : null, unit: u,                       // aim for this set, and what this set was last time
    quick: timed ? [] : Array.from({ length: 7 }, (_, k) => lo + k),                                  // "or tap how many you did"
    rest: { dur: fo.restDur, choices: [60, 90, 120, 180] }, lastSet: n ? fo.sets[n - 1] : null,
    hitAll, result: hitAll ? `Every set reached ${s.target}${timed ? "s" : ""}. Save it, then mark this step as mastered.`
      : `${shorts.length ? `Short by ${shorts.join(", ")}${timed ? "s" : " reps"} today.` : ""}${missing ? ` ${missing} more set${missing === 1 ? "" : "s"} needed to master it.` : ""}`.trim(),
    canMaster: fo.phase === "saved" && fo.hit && statusOf(fo.tid, fo.i) === "cur",
    xpHtml: xpLive(), cuesOpen: !!fo.cues, armed: fo.arm,     // armed: the next tap on close discards the sets, so say so on the button
    askNotify: canNotify() && Notification.permission === "default" };
}
// the sheet that slides over the session: "Did you do this set?" or "Edit set 2". null when it is closed
function sheetView() {
  if (!fo || (fo.pending == null && fo.edit == null)) return null;
  const s = step(fo.tid, fo.i), timed = isTime(s.unit), u = timed ? "s" : " reps", ask = fo.pending != null, v = ask ? fo.pending : fo.editV, n = fo.sets.length;
  return { ask, value: v, unit: `${timed ? "sec" : v === 1 ? "rep" : "reps"}${isSide(s.unit) ? " per side" : ""}`, hit: v >= s.target,
    kicker: ask ? `Set ${n + 1} of ${Math.max(s.sets, n + 1)}` : fo.loggedId ? "Already saved, so changes update your log" : "Finished set", title: ask ? "Did you do this set?" : `Edit set ${fo.edit + 1}`,
    note: v >= s.target ? "That hits the target." : `The target is ${s.target}${u}.`, okText: ask ? `Yes, log ${v}${u}` : "Save",
    minus: ask ? "pend-minus" : "edit-minus", plus: ask ? "pend-plus" : "edit-plus", ok: ask ? "pend-ok" : "edit-save", cancel: ask ? "pend-cancel" : "edit-cancel", cancelText: ask ? "Not yet" : "Cancel",
    delText: ask ? null : fo.delArm ? "Tap again to erase this set" : "Erase this set" };
}
// warm-up and cool-down (renderWarm)
function warmView() {
  const warm = wu.kind === "warm", D = DRILLS[wu.list[wu.k]], left = wuLeft(), next = wu.list[wu.k + 1];
  return { warm, title: warm ? "Warm-up" : "Cool-down", done: wu.done, n: wu.k + 1, of: wu.list.length, name: D[0], cue: D[2], fig: D[3] ? { tid: D[3][0], i: D[3][1] } : null,
    text: mmss(Math.ceil(left)), p: left / D[1], running: wu.running, started: !!(wu.running || wu.acc || wu.k), total: mmss(Math.ceil(wuTotal())) + " left", next: next ? DRILLS[next][0] : null,
    drills: wu.list.map((k, j) => ({ name: DRILLS[k][0], secs: DRILLS[k][1], state: j < wu.k ? "done" : j === wu.k ? "now" : "todo" })) };
}
// Find my level (renderAssess): one yes/no question at a time, then the results
function assessView() {
  if (pa.end) return { end: true, rows: TRACKS.map(t => { const n = t.steps.length, L = pa.res[t.id] ?? lvl(t.id), was = lvl(t.id);
    return { tid: t.id, ladder: t.name, group: t.group, complete: L >= n, n: Math.min(L + 1, n), of: n, i: Math.min(L, n - 1), name: L >= n ? "Ladder complete" : step(t.id, L).name, was: L === was ? null : was >= n ? "complete" : `step ${was + 1}` }; }) };
  const t = TRACKS[pa.k], i = Math.ceil((pa.lo + pa.hi) / 2) - 1;
  return { end: false, ...stepInfo(t.id, i), q: pa.k + 1, qAll: TRACKS.length, p: pa.k / TRACKS.length, ask: requirement(step(t.id, i)).replace(/<\/?b>/g, "") };
}
// No excuses (renderLock)
function lockInfo() {
  const p = planToday() || []; if (!p.length) return null; const K = keptDays();
  return { first: stepInfo(p[0].id, p[0].i), items: p.map(it => stepInfo(it.id, it.i)), kept: K.have, of: K.need, warmMin: flowMins("warm", p.map(it => it.id)),
    skipping: !!lockSkip, skipLeft: Math.max(0, Math.ceil((lockSkip - Date.now()) / 1000)),       // after "I don't feel like it": 15 seconds before Skip works
    gymLeft: gymLeft(), outUsed: outUsed() };
}

// ---- Celebrations take turns; a tap ends one early. A design draws partyHTML(p):
//   p.kind "mastered": everything stepInfo() gives (name, ladder, group, last, next …) plus p.gain, the XP it paid
//   p.kind "level" | "rep" | "trophy" | "challenge": p.kicker, p.title, p.note as plain text; p.icon (a trophy, svg) or p.rep (the new, stronger Rep, svg)
let partyBusy = false;
function partyHTML(p) { return `<div class="party-card"><b>${esc(p.title || p.name)}</b></div>`; }
function nextParty() {
  const p = partyQ.shift(), host = $("party-host"); if (!p) { partyBusy = false; return; }
  partyBusy = true; host.innerHTML = `<div class="party party-${p.kind}${p.group ? " g-" + p.group : ""}" role="status">${partyHTML(p)}</div>`;
  const el = host.firstChild; let over = false;
  const end = () => { if (over) return; over = true; el.classList.add("out"); setTimeout(() => { if (host.firstChild === el) host.innerHTML = ""; nextParty(); }, RM ? 0 : 280); };
  setTimeout(end, p.kind === "mastered" ? 3400 : 2800); el.addEventListener("click", end);
}
function queueParty(inner, own) {
  const d = document.createElement("div"); d.innerHTML = inner; const q = s => d.querySelector(s), txt = s => q(s) ? q(s).textContent.trim() : "", k = txt(".k");
  partyQ.push({ kind: own ? "rep" : /^Level/.test(k) ? "level" : /^Trophy/.test(k) ? "trophy" : "challenge", kicker: k, title: txt("b"), note: txt(".note"), icon: q(".trophy-big") ? q(".trophy-big").innerHTML : "", rep: own && q("svg") ? q("svg").outerHTML : "" });
  if (!partyBusy) nextParty();
}
function celebrate(tid, i, gain) { partyQ.unshift({ kind: "mastered", ...stepInfo(tid, i), gain }); if (!partyBusy) nextParty(); }
