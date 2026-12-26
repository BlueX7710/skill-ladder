// ---- Design A, pages: Plan is the notice board in the park, Log is the scoreboard

// The notice board: a card per goal, the week as pennants on a rope, the open day as a ladder, the lock
function renderPlan() {
  const host = $("plan");
  if (!state.plan || planDraft) return p_setup(host);
  const p = state.plan, days = planDays(), td = todayIdx(), eq = planEquip(p);
  if (planDay === null || !p.days.includes(planDay)) planDay = p.days.includes(td) ? td : ([...p.days].sort((a, b) => a - b).find(d => d > td) ?? Math.min(...p.days));
  const D = days[planDay], N = trainInfo(), ids = D.items.map(x => x.tid);
  keepScroll(() => { host.innerHTML = `<div class="p-plan">
    <h1 class="p-title out">Your plan</h1>
    ${goalInfo().map(p_goal).join("")}
    <h2 class="p-head out">Your week</h2>
    <p class="p-pill">${p.days.length} days, ${p.minutes} min each, ${eq.length ? EQUIP.filter(e => eq.includes(e[0])).map(e => e[1]).join(", ") : "no equipment"}</p>
    <div class="p-park">${yard({ rig: false, ground: 58 })}
      <div class="p-week"><span class="p-post"></span><span class="p-post"></span>
        <svg class="p-rope" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q50 40 100 8" vector-effect="non-scaling-stroke"/></svg>
        ${days.map(p_pennant).join("")}</div></div>
    <div class="p-ground">
      ${canHang(eq) ? "" : `<p class="card p-note">No bar or rings, so the pulling ladders are left out. Rows under a sturdy table keep your back working until you get a bar.</p>`}
      <h2 class="p-head out">${D.name}${D.today ? ", today" : ""}</h2>
      <div class="p-ladder">
        <button type="button" class="p-rung p-warm wood" data-w="warm" data-ids="${ids.join()}"><span class="p-ico">${icon("flame")}</span><b>Warm up, ${flowMins("warm", ids)} min</b><span class="p-go">${icon("play")}</span></button>
        <ol>${D.items.map(s => p_rung(s, eq)).join("")}</ol>
      </div>
      ${D.today ? `<button type="button" class="btn p-today" data-view="today">Go to today's workout</button>` : ""}
      <section class="card p-train">
        <div class="p-train-h"><h2>Make me train</h2>${N.of ? `<p class="p-kept">${icon("flame")}Kept ${N.kept} of the last ${N.of}</p>` : ""}</div>
        <button type="button" class="p-switch" data-lk="toggle" role="switch" aria-checked="${N.lock}"><span>No-excuses lock: ${N.lock ? "on" : "off"}</span><i aria-hidden="true"><em>${icon(N.lock ? "lock" : "unlock")}</em></i></button>
        <label class="p-lab" for="train-at">Training time</label><input type="time" id="train-at" value="${N.at}">
        <p class="p-lab">Never lock between</p>
        <div class="p-two"><input type="time" id="train-off-a" aria-label="Off hours start" value="${N.offFrom}"><span>and</span><input type="time" id="train-off-b" aria-label="Off hours end" value="${N.offTo}"></div>
        <p class="p-says${N.clash ? " p-clash" : ""}">${N.text}</p>
        <a class="btn alt" id="train-cal" href="${esc(calendarUrl())}" target="_blank" rel="noopener">${icon("plan")}Add to Google Calendar</a>
        <p class="small">The app can't alert you while it's closed, but your calendar can. If you change your days or time, delete the old event and add it again.</p>
        ${NATIVE ? `<button type="button" class="btn alt" data-lk="blocker">${icon("lock")}Choose apps to block</button>` : `<p class="small p-blocker">Blocking social media needs the Skill Ladder Android app. A web page can't block other apps.</p>`}
      </section>
      <div class="p-end"><button type="button" class="p-quiet" data-plan="edit">Change plan</button><button type="button" class="p-quiet${planArmed ? " p-armed" : ""}" data-plan="remove">${planArmed ? "Tap again to remove the plan" : "Remove plan"}</button></div>
    </div></div>`; });
}

function p_goal(G) {
  return `<article class="card p-goal g-${G.group}">
  <span class="p-stage">${figStep(G.id, G.n - 1, "fig", true)}</span>
  <div class="p-goal-t">
    <p class="tag">${G.main ? "Main goal" : "Second goal"}</p>
    <h2>${esc(G.goalName)}</h2>
    ${barHtml(G.level / G.n, `${G.level} of ${G.n}`)}
    <p class="p-eta">${G.eta ? `${icon("clock")}About ${G.eta} to go.` : `${icon("star")}Mastered.`}</p>
  </div>
  ${G.locked ? `<p class="p-now">${icon("lock")}<span>First unlock it: ${esc(G.locked.step)} on the ${esc(G.locked.ladder)} ladder.</span></p>` : G.now ? `<p class="p-now"><span>Working on <b>${esc(G.now)}</b>.</span></p>` : ""}
  <button type="button" class="btn alt" data-ladder="${G.id}">See the ladder</button></article>`;
}

// one pennant on the rope; its height follows the sag of the rope
function p_pennant(x) {
  const t = (x.d + .5) / 7, y = Math.round(8 + 64 * t * (1 - t));
  const shape = x.planned ? "M3 3H41V55L22 81L3 55Z" : "M3 3H29V31L16 45L3 31Z";
  return `<button type="button" class="p-flag${x.planned ? "" : " p-rest"}${x.today ? " p-now-day" : ""}" style="--y:${y}px" ${x.planned ? `data-pday-view="${x.d}"` : "disabled"} aria-pressed="${x.d === planDay}" aria-label="${x.name}${x.planned ? `, ${x.items.length} exercises` : ", rest day"}${x.trained ? ", trained" : ""}">
    <span class="p-peg"></span><span class="p-cloth"><svg viewBox="0 0 ${x.planned ? "44 84" : "32 48"}" aria-hidden="true">${x.today ? `<path class="p-ring" d="${shape}"/>` : ""}<path class="p-fill" d="${shape}"/></svg>
    <b>${x.short}</b><em>${x.planned ? x.items.length : "–"}</em>${x.trained ? `<i class="p-tick">${icon("check")}</i>` : ""}</span></button>`;
}

function p_rung(s, eq) {
  const swap = eq.includes("par") ? "" : parSwap(s.tid, s.i);
  return `<li class="p-rung wood g-${s.group}">${moveTile(s.tid, s.i, 54)}
    <div class="p-rung-t"><span class="tag">${esc(s.why)}</span><b>${esc(s.name)}</b><span>${s.goalWords}, rest ${s.rest}s</span>${swap ? `<span class="p-swap">${swap}</span>` : ""}</div>
    <button type="button" class="p-go" data-focus="${s.tid}:${s.i}" aria-label="Start ${esc(s.name)}">${icon("play")}</button></li>`;
}

// Making a plan: one question per card
function p_setup(host) {
  const d = planDraft || (planDraft = { goals: [], days: [0, 2, 4], minutes: 45, equip: ["bar"] }), ok = d.goals.length && d.days.length;
  const card = (n, q, body) => `<section class="card p-q"><span class="p-num" aria-hidden="true">${n}</span><h2>${q}</h2>${body}</section>`;
  keepScroll(() => { host.innerHTML = `<div class="p-setup">
    <h1 class="p-title out">${state.plan ? "Change your plan" : "Make a plan"}</h1>
    ${card(1, "What equipment do you have?", `<div class="p-equip">${EQUIP.map(([k, n]) => `<button type="button" class="chip" data-pequip="${k}" aria-pressed="${d.equip.includes(k)}">${d.equip.includes(k) ? icon("check") : icon("plus")}${n}</button>`).join("")}</div>`)}
    ${card(2, "What do you want to learn most?", `<p class="sub">Pick up to two. The first gets the most practice.</p>
      <button type="button" class="btn alt" data-w="a-start">${icon("target")}Find my level</button>
      <div class="p-goals">${ladders().map(L => { const k = d.goals.indexOf(L.id), can = canDo(L.id, d.equip);
        return `<button type="button" class="p-pick g-${L.group}" data-goal="${L.id}" aria-pressed="${k >= 0}"${can ? "" : " disabled"}><span class="p-stage">${fig(L.id)}</span>${k >= 0 ? `<span class="p-medal">${k + 1}<span class="sr">. </span></span>` : ""}<b>${esc(L.goalName)}</b><span class="p-pick-s">${!can ? needsText(L.id) : L.complete ? "Already mastered" : esc(L.name)}</span></button>`; }).join("")}</div>`)}
    ${card(3, "Which days can you train?", `<div class="p-days">${DAY_SHORT.map((s, k) => `<button type="button" class="chip" data-pday="${k}" aria-pressed="${d.days.includes(k)}" aria-label="${DAY_NAMES[k]}">${s}</button>`).join("")}</div>
      <div class="p-short">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="chip" data-pdays="${n}" aria-pressed="${d.days.length === n}">${n} days</button>`).join("")}</div>`)}
    ${card(4, "How long is each session?", `<div class="p-mins">${[30, 45, 60].map(n => `<button type="button" class="chip" data-pmin="${n}" aria-pressed="${d.minutes === n}"><b>${n}</b> min</button>`).join("")}</div>`)}
    <div class="p-tray">
      ${!d.goals.length ? `<p>Pick a goal to continue.</p>` : !d.days.length ? `<p>Pick at least one training day.</p>` : ""}
      <div class="row">${state.plan ? `<button type="button" class="p-cancel" data-plan="cancel">Cancel</button>` : ""}<button type="button" class="btn" data-plan="create"${ok ? "" : " disabled"}>${state.plan ? "Update my plan" : "Create my plan"}</button></div>
    </div></div>`; });
}

// The scoreboard: this week, what got stronger, the trophy shelves, the lawn, history
function renderLog() {
  const list = trophyList(), pick = list.find(t => t.id === trophyPick), cells = heatCells(), up = strengthRows(), days = historyDays();
  const trained = cells.filter(c => c.sets).length, shelves = Array.from({ length: Math.ceil(list.length / 4) }, (_, k) => list.slice(k * 4, k * 4 + 4));
  const how = t => `<div class="p-how${t.got ? " p-got" : ""}" role="status">${p_cup(t)}<div><p><b>${esc(t.name)}</b>: ${esc(t.how)}. ${t.got ? "Earned." : `${t.have} of ${t.need} so far.`}</p>${t.got ? "" : barHtml(t.have / t.need)}</div></div>`;
  keepScroll(() => { $("log").innerHTML = `<div class="p-log">
    <h1 class="p-title out">Log</h1>
    <section class="p-score wood"><h2>This week</h2>
      <ul>${weekTiles().map(t => `<li><b class="${t.value.length > 4 ? "p-long" : ""}">${t.value}</b><span>${t.label}</span><em class="${t.diff > 0 ? "p-up" : t.diff < 0 ? "p-down" : ""}">${t.diffText}</em></li>`).join("")}</ul></section>

    <h2 class="p-head out">Stronger in the last 4 weeks</h2>
    ${up.length ? `<ul class="card p-strong">${up.map(r => `<li class="g-${r.group}">${moveTile(r.tid, r.i, 52)}
        <div><b>${esc(r.name)}</b>${r.mastered ? "" : `<span>${r.old} → ${r.now}${r.unit}</span>`}</div>
        ${r.mastered ? `<strong class="p-mast">${icon("star")}Mastered</strong>` : `<strong aria-hidden="true">${r.now}</strong>`}</li>`).join("")}</ul>`
      : `<div class="card p-empty"><span class="p-rep">${repSvg("think")}</span><p>Keep logging your sets. When your best set beats the one from over 4 weeks ago, or you master a step, it shows up here.</p></div>`}

    <h2 class="p-head out">Trophies, ${list.filter(t => t.got).length} of ${list.length}</h2>
    <div class="card p-cabinet">
      ${pick ? "" : `<p class="p-hint" role="status">Tap a trophy to see how to earn it.</p>`}
      ${shelves.map(row => `<div class="p-shelf">${row.map(t => `<button type="button" class="p-trophy${t.got ? " p-got" : ""}" data-trophy="${t.id}" aria-pressed="${trophyPick === t.id}" aria-label="${esc(t.name)}, ${t.got ? "earned" : `${t.have} of ${t.need}`}">${p_cup(t)}<i aria-hidden="true"></i><span>${esc(t.name)}</span></button>`).join("")}</div>${pick && row.includes(pick) ? how(pick) : ""}`).join("")}
    </div>

    <h2 class="p-head out">Last 16 weeks</h2>
    <p class="p-pill">${trained} training days</p>
    <div class="p-bed wood"><div class="p-lawn" role="img" aria-label="${trained} training days in 16 weeks">${cells.map(c => `<i data-lv="${c.lv}"${c.today ? ` class="p-t"` : ""}${c.future ? ` style="visibility:hidden"` : ""}></i>`).join("")}</div></div>

    <h2 class="p-head out">History</h2>
    ${days.length ? "" : `<div class="card p-empty"><span class="p-rep">${repSvg("sleepy")}</span><p>No sessions yet. Log sets from today's workout or from a skill and they show up here.</p></div>`}
    ${days.map(d => `<section class="card p-day"><h3>${esc(d.day)}</h3><ul>${d.items.map(p_entry).join("")}</ul></section>`).join("")}

    <h2 class="p-head out">Backup and restore</h2>
    <div class="card p-backup">${backupHTML()}<button type="button" class="p-erase${armed === "reset" ? " p-armed" : ""}" data-reset>${armed === "reset" ? "Tap again to erase all progress and logs" : "Reset all progress"}</button></div>
  </div>`; });
}

// a trophy: gold with a dark edge when earned (two copies of the icon make the edge), a silhouette when not
function p_cup(t) {
  return `<span class="p-cup${t.got ? " p-got" : ""}" aria-hidden="true">${t.icon}${t.got ? t.icon : ""}</span>`;
}

function p_entry(x) {
  return `<li class="g-${x.group}">${moveTile(x.tid, x.i, 48)}
  <div class="p-what"><b>${esc(x.name)}</b><span>${esc(x.ladder)}, target ${x.goal}</span></div>
  ${logEditing === x.id ? `<div class="p-edit"><div data-logbox="${x.id}">${x.sets.map((v, k) => `<input type="number" inputmode="numeric" min="0" value="${v}" aria-label="Set ${k + 1}">`).join("")}<input type="number" inputmode="numeric" min="0" placeholder="+" aria-label="Add a set"></div>
      <div class="row"><button type="button" class="btn" data-logsave="${x.id}">Save</button><button type="button" class="btn alt" data-logcancel>Cancel</button></div></div>`
    : `<div class="p-vals"><button type="button" class="chip${x.hit ? " p-hit" : ""}" data-logedit="${x.id}" aria-label="Edit sets: ${x.sets.join(", ")}">${x.sets.join(" · ")}${x.hit ? icon("check") : ""}</button><button type="button" class="p-remove${armed === x.id ? " p-armed" : ""}" data-del="${x.id}">${armed === x.id ? "Delete?" : "Remove"}</button></div>`}</li>`;
}
