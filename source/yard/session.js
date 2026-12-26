// ---- Session, design A: the practice spot. One place for a set, a hold, rest, done and warm-up: sky, sun, grass, Rep, and a steel tray.

// The yard at the bottom of a stage, with the sun behind the city. The sun rides an arc driven by --p (see .s-sun).
function s_scene(side = "up") { return `<span class="s-sunarm s-${side}"><span class="s-sun"><i></i></span></span><span class="s-scene">${yard({ rig: false, ground: 70 })}</span>`; }

// Rep doing a step, stood on the grass: --vf is the share of the picture he really uses above the ground, --bf the empty share under it.
// Bars get posts down into the grass.
function s_rep(tid, i) {
  const p = pose(tid, i, true, { headR: 10, headAt: 12, pad: 8 }); if (!p) return "";
  const [bx, by, bw, bh] = p.box, pts = p.frames.flatMap(j => [j.S, j.P, ...j.A1, ...j.L1, ...(j.A2 || []), ...(j.L2 || [])]);
  const bars = p.props.filter(q => q.line && Math.abs(q.line[1] - q.line[3]) < 1), posts = p.props.some(q => q.line && Math.abs(q.line[0] - q.line[2]) < 1) ? [] : bars;
  const ground = p.floor ? 94 : Math.max(...pts.map(q => q[1])) + 8;
  const top = Math.min(...pts.map(q => q[1] - 5), ...p.frames.map(j => j.H[1] - 12), ...p.props.map(q => q.line ? Math.min(q.line[1], q.line[3]) - 3 : q.rect[1]));
  const leg = (x, y) => `<path d="M${r1(x)} ${r1(y)}V${r1(ground + 1)}" stroke="var(--steel-lip)" stroke-width="5.4"/><path d="M${r1(x)} ${r1(y)}V${r1(ground)}" stroke="var(--steel)" stroke-width="3"/>`;
  return `<span class="s-rep${(ground - top) / bw > .8 ? " s-tall" : ""}" style="--vf:${((ground - top) / bh).toFixed(3)};--bf:${((by + bh - ground) / bh).toFixed(3)}">
    ${posts.length ? `<svg class="s-posts" viewBox="${p.box.join(" ")}" aria-hidden="true" stroke-linecap="round">${posts.map(q => leg(q.line[0], q.line[1]) + leg(q.line[2], q.line[3])).join("")}</svg>` : ""}
    ${figStep(tid, i, "fig s-fig")}</span>`;
}
// Rep himself on the grass (napping, cheering, waiting)
function s_mascot(mood, cls = "") { return `<span class="s-mascot ${cls}">${repSvg(mood)}</span>`; }

// The set slots. Done ones open the editor.
function s_sets(V) {
  return `<ol class="s-sets" aria-label="${V.phase === "work" ? `Set ${V.setNo} of ${V.setsAll}` : `${V.setsDone} of ${V.sets} sets`}">${V.setList.map(x => x.state === "done"
    ? `<li><button type="button" class="s-set done${x.hit ? " hit" : ""}" data-f="editset" data-k="${x.k}" aria-label="Set ${x.k + 1}: ${x.value}${x.hit ? ", target hit" : ""}. Edit"><b>${x.value}${V.unit}</b>${x.hit ? icon("check") : ""}</button></li>`
    : `<li><span class="s-set ${x.state}">${x.state === "now" ? "now" : x.k + 1}</span></li>`).join("")}</ol>`;
}
// Done and saved: each set is a medal
function s_medals(V) {
  const done = V.setList.filter(x => x.state === "done");
  return `<ol class="s-medals${done.length > 3 ? " many" : ""}">${done.map(x => `<li style="--k:${x.k}"><button type="button" class="s-medal${x.hit ? " hit" : ""}" data-f="editset" data-k="${x.k}" aria-label="Set ${x.k + 1}: ${x.value}${x.hit ? ", target hit" : ""}. Edit">${x.value}${V.unit}</button></li>`).join("")}</ol>`;
}
function s_sheet(S, first) {
  return `<div class="f-scrim${first ? " in" : ""}"${S.ask ? "" : ` data-f="edit-cancel"`}></div>
    <div class="f-sheet sheet${first ? " in" : ""}" role="dialog" aria-label="${S.title}">
      <p class="s-kicker">${S.kicker}</p><h3>${S.title}</h3>
      <div class="s-dial"><button type="button" class="ib" data-f="${S.minus}" aria-label="Less">${icon("minus")}</button>
        <p><b data-live="sheet">${S.value}</b><span>${S.unit}</span></p><button type="button" class="ib" data-f="${S.plus}" aria-label="More">${icon("plus")}</button></div>
      <p class="s-note" data-live="sheet-note">${S.note}</p>
      <button type="button" class="btn" data-f="${S.ok}" data-live="sheet-ok"${S.value ? "" : " disabled"}>${S.okText}</button>
      <button type="button" class="btn alt" data-f="${S.cancel}">${S.cancelText}</button>
      ${S.delText ? `<button type="button" class="link s-del" data-f="edit-del">${S.delText}</button>` : ""}</div>`;
}

// The stage and tray of each phase
function s_work(V) {
  const side = V.side ? " each side" : "";
  const aim = V.aimNow ? `<p class="s-aim">Aim for <b>${V.aimNow.goal}${V.unit}</b> this set${V.aimNow.last != null ? `, last time ${V.aimNow.last}${V.unit}` : ""}</p>` : "";
  const count = `<span class="s-count"><span class="s-setlbl">Set ${V.setNo} of ${V.setsAll}</span>
    <b class="s-num${V.timed ? " s-time" : ""}" data-live="count" data-v="${V.text}"${V.timed ? "" : " data-bump"}>${V.text}</b><span class="s-of">of ${V.target}${V.unit}${side}</span></span>`;
  const stage = `<button type="button" class="s-stage tapzone${V.hit ? " hit" : ""}" data-f="${V.timed ? "go" : "plus"}"${V.timed ? "" : " data-count-label"} data-live="p" style="--p:${V.p}"
    aria-label="${V.timed ? V.running ? "Stop the hold" : "Start the hold" : `Count a rep. ${V.count} of ${V.target} so far`}">
    ${s_scene()}${s_rep(V.tid, V.i)}${count}${V.timed ? "" : `<span class="s-hint">Tap after each rep</span>`}</button>`;
  const gold = !V.timed ? `<button type="button" class="btn" data-f="done"${V.count ? "" : " disabled"}>${icon("check")}Finish set</button>`
    : V.running ? `<button type="button" class="btn" data-f="go">${icon("pause")}Stop</button>`
    : V.started ? `<button type="button" class="btn" data-f="done">${icon("check")}Finish set</button>` : `<button type="button" class="btn" data-f="go">${icon("play")}Start hold</button>`;
  const step = (a, ic, label) => V.running ? "" : `<button type="button" class="ib" data-f="${a}" aria-label="${label}">${icon(ic)}</button>`;
  const tray = `${aim}<p class="s-xp" data-live="xp">${V.xpHtml}</p>
    ${V.timed ? "" : `<p class="s-or">Or tap how many you did</p><div class="s-quick">${V.quick.map(n => `<button type="button" class="chip" data-f="quick" data-v="${n}">${n}</button>`).join("")}</div>`}
    <div class="s-main">${V.timed ? step("tminus", "minus", "One second less") : step("minus", "minus", "One rep less")}${gold}${V.timed ? step("tplus", "plus", "One second more") : ""}</div>
    ${V.timed && !V.running && V.started ? `<button type="button" class="link s-lite" data-f="go">${icon("play")}Keep going</button>` : ""}`;
  return { stage, tray };
}
function s_rest(V) {
  const stage = `<div class="s-stage" data-live="p" style="--p:${V.p}">${s_scene("down")}${s_mascot("sleepy", "s-nap")}
    <div class="s-count" role="timer"><b class="s-num s-time" data-live="count">${V.text}</b><p class="s-next">Next: set ${V.setNo}, ${V.target}${V.timed ? "s" : " reps"}${V.side ? " each side" : ""}</p></div></div>`;
  const tray = `<div class="s-rests">${V.rest.choices.map(d => `<button type="button" class="chip" data-f="rest" data-d="${d}" aria-pressed="${V.rest.dur === d}">${d}s</button>`).join("")}<button type="button" class="chip" data-f="rest30">+30s</button></div>
    <div class="s-main"><button type="button" class="btn" data-f="skip">${icon("next")}Start next set</button></div>
    <div class="s-more"><button type="button" class="link s-lite" data-g="open" data-rest="1">${icon("game")}Play a game while you rest</button>
      <button type="button" class="link s-lite" data-f="undo">${icon("undo")}Undo last set (${V.lastSet}${V.unit})</button>
      ${V.askNotify ? `<button type="button" class="link s-lite s-wide" data-f="notify">${icon("bell")}Tell me when rest ends</button>` : ""}</div>`;
  return { stage, tray };
}
function s_end(V) {
  const saved = V.phase === "saved";
  const stage = `<div class="s-stage" style="--p:1">${s_scene()}
    <div class="s-win"><h2 class="out">${saved ? "Saved" : V.hitAll ? "Target hit" : "Session done"}</h2>${s_medals(V)}
      <div class="s-podium">${s_mascot("cheer")}<i></i></div></div></div>`;
  const msg = !saved ? V.result : V.canMaster ? `Ready to move up to ${V.next ? esc(V.next) : "the top of the ladder"}?` : "It's in your log.";
  const tray = `<div class="s-result">${msg ? `<p>${msg}</p>` : ""}${saved ? "" : `<p class="s-xp" data-live="xp">${V.xpHtml}</p>`}</div>
    ${!saved ? `<div class="s-main"><button type="button" class="btn" data-f="save">${icon("check")}Save to log</button></div><button type="button" class="link s-lite" data-f="more">${icon("plus")}Add another set</button>`
    : V.canMaster ? `<div class="s-main"><button type="button" class="btn" data-f="master">${icon("star")}Mark as mastered, +${V.xpMaster} XP</button></div><button type="button" class="link s-lite" data-f="close">Not yet</button>`
    : `<div class="s-main"><button type="button" class="btn" data-f="close">Done</button></div>`}`;
  return { stage, tray };
}

// The guided session: minimised bar, or the practice spot with its sheet
function renderFocus() {
  if (!fo) return; saveFo();
  const V = sessionView(), host = $("focus-host");
  if (V.min) {
    host.innerHTML = `<button type="button" class="f-pill g-${V.group}" data-f="resume"><span class="s-face">${repSvg(V.phase === "rest" ? "sleepy" : "happy")}</span>
      <span class="s-pilltext"><b>${esc(V.name)}</b><span data-live="status">${V.status}</span></span><span class="s-pillup">${icon("next")}</span></button>`;
    return;
  }
  const P = V.phase === "work" ? s_work(V) : V.phase === "rest" ? s_rest(V) : s_end(V), S = sheetView();
  const turned = opening("focus-host", V.phase), sheetNew = !host.querySelector(".f-sheet");
  keepScroll(() => { host.innerHTML = `<div class="focus s-run s-${V.phase} g-${V.group}${V.fresh ? " enter" : ""}${turned ? " s-turn" : ""}" data-key="${V.phase}" role="dialog" aria-label="${esc(V.name)} session">
    <div class="s-col"><div class="s-top">
        <button type="button" class="ib" data-f="min" aria-label="Minimise, the session keeps running">${icon("down")}</button>
        <div class="s-title"><h2 class="f-name out">${V.phase === "rest" ? "Rest" : esc(V.name)}</h2><p>${esc(V.ladder)}, step ${V.n} of ${V.of}</p></div>
        <button type="button" class="ib" data-f="cues" aria-expanded="${V.cuesOpen}" aria-label="How to do it">${icon("info")}</button>
        <button type="button" class="ib f-x${V.armed ? " arm" : ""}" data-f="exit" aria-label="${V.armed ? "Tap again to throw these sets away" : "End session"}">${V.armed ? "Discard sets?" : icon("close")}</button>
      </div>
      ${V.phase === "work" || V.phase === "rest" ? s_sets(V) : ""}
      <div class="s-field">${P.stage}<div class="pb-flag">${icon("star")}New best!</div>
        ${V.cuesOpen ? `<div class="s-cues card" data-keep="cues"><ol>${V.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ol><a class="btn alt" href="${V.video}" target="_blank" rel="noopener">${icon("video")}Watch how on YouTube</a></div>` : ""}</div>
      <div class="s-tray">${P.tray}</div></div>
    ${S ? s_sheet(S, sheetNew) : ""}</div>`; });
}

// a tap counted: the big number bounces
function onLive(text) {
  const n = document.querySelector("#focus-host .s-num");
  if (!n || n.dataset.v === text) return;
  n.dataset.v = text;
  if (n.hasAttribute("data-bump")) { n.classList.remove("s-bump"); void n.offsetWidth; n.classList.add("s-bump"); }
}

// A drill without a figure: Rep big on a mat, a turning arrow at each hand for the circles
function s_drill(V) {
  const ring = side => `<svg class="s-ring ${side}" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${[["var(--out)", 13], ["#fff", 6]].map(([c, w]) => `<path d="M32 9a23 23 0 0 1 22 17M32 55a23 23 0 0 1-22-17M58 15l-4 12-12-4M6 49l4-12 12 4" stroke="${c}" stroke-width="${w}"/>`).join("")}</svg>`;
  return `<span class="s-drill${V.running ? " on" : ""}"><i></i>${/circle/i.test(V.name) ? ring("l") + ring("r") : ""}${s_mascot(V.running ? "flex" : "happy")}</span>`;
}

// Warm-up and cool-down, in the same place: the sun goes down with the time that is left
function renderWarm() {
  const V = warmView(), first = opening("flow-host", V.done ? "warmdone" : "warm"), host = $("flow-host");
  if (V.done) {
    host.innerHTML = `<div class="focus s-run s-saved${first ? " s-turn" : ""}" data-key="warmdone" role="dialog" aria-label="${V.title} done"><div class="s-col">
      <div class="s-field"><div class="s-stage" style="--p:1">${s_scene()}
        <div class="s-win"><h2 class="out">${V.warm ? "Warmed up" : "All done"}</h2><div class="s-podium">${s_mascot("cheer")}<i></i></div></div></div></div>
      <div class="s-tray"><div class="s-result"><p>${V.warm ? "Start with the first exercise on today's list." : "Nice work. That's the session finished."}</p></div>
        <div class="s-main"><button type="button" class="btn" data-w="${V.warm ? "towork" : "close"}">${V.warm ? "Go to today's workout" : "Done"}</button></div></div></div></div>`;
    return;
  }
  const group = V.fig ? T[V.fig.tid].group : "Legs";
  keepScroll(() => { host.innerHTML = `<div class="focus s-run s-warm g-${group}${first ? " enter s-turn" : ""}" data-key="warm" role="dialog" aria-label="${V.title}"><div class="s-col">
    <div class="s-top"><button type="button" class="ib" data-w="close" aria-label="End the ${V.title.toLowerCase()}">${icon("close")}</button>
      <div class="s-title"><h2 class="f-name out">${esc(V.name)}</h2><p>${V.title}, ${V.n} of ${V.of}</p></div>
      <span class="s-total" data-live="total">${V.total}</span></div>
    <ol class="s-planks" aria-label="Drill ${V.n} of ${V.of}">${V.drills.map(d => `<li class="${d.state}"><span class="sr">${esc(d.name)}, ${d.state === "todo" ? "to come" : d.state}</span></li>`).join("")}</ol>
    <div class="s-field"><div class="s-stage" data-live="p" style="--p:${V.p}">${s_scene("down")}${V.fig ? s_rep(V.fig.tid, V.fig.i) : s_drill(V)}
      <div class="s-count" role="timer"><b class="s-num s-time" data-live="count">${V.text}</b></div></div></div>
    <div class="s-tray"><p class="s-cue">${esc(V.cue)}</p>
      <div class="s-main"><button type="button" class="ib" data-w="prev" aria-label="Previous drill"${V.n > 1 ? "" : " disabled"}>${icon("back")}</button>
        <button type="button" class="btn" data-w="pause">${icon(V.running ? "pause" : "play")}${V.running ? "Pause" : V.started ? "Resume" : "Start"}</button>
        <button type="button" class="ib" data-w="next" aria-label="Next drill">${icon("next")}</button></div>
      <p class="s-upnext">${V.next ? `Next: ${esc(V.next)}` : "Last one"}</p></div></div></div>`; });
}

// Find my level: one question at a time, then the scoreboard
function renderAssess() {
  const V = assessView(), host = $("flow-host"), first = opening("flow-host", V.end ? "levels" : "ask");
  if (V.end) {
    keepScroll(() => { host.innerHTML = `<div class="focus s-results${first ? " s-turn" : ""}" data-key="levels" role="dialog" aria-label="Your levels"><div class="s-col">
      <div class="s-head"><h2 class="out">Your levels</h2><p>Each ladder starts at the first step you can't do yet.</p></div>
      <div class="s-board wood"><ul data-keep="levels">${V.rows.map(r => `<li class="g-${r.group}">${moveTile(r.tid, r.i, 46)}<div><b>${esc(r.ladder)}</b><span>${r.complete ? "Complete" : `Step ${r.n}: ${esc(r.name)}`}</span></div>${r.was ? `<em>was ${r.was}</em>` : ""}</li>`).join("")}</ul></div>
      <div class="s-tray"><div class="s-main"><button type="button" class="btn" data-w="a-save">${icon("check")}Save my levels</button></div><button type="button" class="link s-lite" data-w="close">Cancel</button></div></div></div>`; });
    return;
  }
  host.innerHTML = `<div class="focus s-ask g-${V.group}${first ? " s-turn" : ""}" data-key="ask" role="dialog" aria-label="Find my level"><div class="s-col">
    <div class="s-top"><button type="button" class="ib" data-w="close" aria-label="Stop">${icon("close")}</button>
      <div class="s-progress">${barHtml(V.p, `${V.q} of ${V.qAll}`)}</div></div>
    <div class="s-show"><span class="s-ladtag">${esc(V.ladder)}</span>${figStep(V.tid, V.i, "fig")}</div>
    <div class="s-q"><h2 class="out">${esc(V.name)}</h2><p class="f-msg">Can you do this today, with good form?</p><p class="s-amount">${V.ask}</p></div>
    <div class="s-tray"><div class="s-main"><button type="button" class="btn alt" data-w="a-no">No</button><button type="button" class="btn" data-w="a-yes">${icon("check")}Yes</button></div>
      <div class="s-more"><button type="button" class="link s-lite" data-w="a-never">I haven't trained this</button><button type="button" class="link s-lite" data-w="a-skip">Skip, keep my level</button></div></div></div></div>`;
}

// The lock is the closed gate
function renderLock() {
  const V = lockInfo(); if (!V) return;
  const first = opening("lock-host", "lock"), leaf = `<span class="s-leaf"><i></i><i></i><i></i><i></i><u></u><u></u></span>`;
  const out = (a, ic, text, off) => `<button type="button" class="s-out" data-lk="${a}"${off ? " disabled" : ""}>${icon(ic)}<span>${text}</span></button>`;
  keepScroll(() => { $("lock-host").innerHTML = `<div class="lock${V.skipping ? " s-skipping" : ""}${first ? " s-turn" : ""}" data-key="lock" data-keep="lock" role="dialog" aria-modal="true" aria-label="Training day">
    <div class="s-gate" aria-hidden="true">${leaf}${leaf}</div>
    <div class="s-col"><div class="s-sign"><h2>${V.skipping ? "Really skip?" : "No excuses.<br>Train."}</h2></div>
      ${s_mascot(V.skipping ? "sleepy" : "flex", "s-guard")}
      <p class="s-why">${V.skipping ? `One set of ${esc(V.first.name)} takes about a minute, and it counts as showing up.` : "The app unlocks when you log one set. Starting is the hard part."}</p>
      ${V.skipping ? "" : `<ul class="s-todo" aria-label="Today">${V.items.map(x => `<li>${moveTile(x.tid, x.i, 56)}<span class="sr">${esc(x.name)}</span></li>`).join("")}</ul>`}
      ${V.of ? `<p class="s-kept">You've kept ${V.kept} of your last ${V.of} planned sessions</p>` : ""}
      <div class="s-acts"><button type="button" class="btn" data-lk="go">${icon("play")}${V.skipping ? "Fine, one set" : `Start: ${esc(V.first.name)}`}</button>
        ${V.skipping ? `<button type="button" class="btn alt" data-lk="skip"${V.skipLeft ? " disabled" : ""}>${V.skipLeft ? `Skip today (${V.skipLeft})` : "Skip today, count it as missed"}</button>`
        : out("warm", "flame", `Warm up first, ${V.warmMin} min`) + out("gym", "gym", V.gymLeft ? `I'm at the gym: take a photo (${V.gymLeft} left this week)` : "Gym photos used up this week", !V.gymLeft)
          + out("out", "out", V.outUsed ? "Out pass used today" : "I'm out: photo for 2 hours off", V.outUsed)}
        <div class="s-last">${V.skipping ? "" : `<button type="button" class="link s-lite" data-lk="ask">I don't feel like it</button>`}<button type="button" class="link s-lite" data-lk="sick">I'm sick or hurt</button></div></div></div></div>`; });
}

// Celebrations burst: rays, the figure or Rep, the name, the XP, paper falling once
function partyHTML(p) {
  const paper = `<span class="s-paper" aria-hidden="true">${Array.from({ length: 12 }, (_, k) => `<i style="--x:${(k * 37 + 6) % 96}%;--d:${(k * 7 % 12) / 24}s;--r:${k % 2 ? 1 : -1}"></i>`).join("")}</span>`;
  return p.kind === "mastered"
    ? `<span class="s-rays" aria-hidden="true"></span>${paper}<div class="party-card"><span class="s-disc">${figStep(p.tid, p.i, "fig")}</span><p class="s-kick">Step mastered</p><b class="out">${esc(p.name)}</b><p class="s-coin">+${p.gain} XP</p><p class="s-then">${p.next ? `Next up: ${esc(p.next)}` : `${esc(p.ladder)} ladder complete`}</p></div>`
    : `<span class="s-rays" aria-hidden="true"></span>${paper}<div class="party-card">${p.icon ? `<span class="s-disc s-trophy">${p.icon}</span>` : `<span class="s-hero">${p.rep || repSvg("flex")}</span>`}<p class="s-kick">${esc(p.kicker)}</p><b class="out">${esc(p.title)}</b><p class="s-then">${esc(p.note)}</p></div>`;
}
