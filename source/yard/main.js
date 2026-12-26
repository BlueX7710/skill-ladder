// ---- The Yard: Today. Rep stands in the park, and the workout is a wooden ladder lying ready in the grass.

// Today: the scene with the HUD, then the ladder (warm-up, exercises, cool-down), then the cards on the grass
function renderToday() {
  const S = sessionToday(), X = totals(), C = challengeInfo(), F = foodInfo(), fresh = isNew(), host = $("today");
  const star = S.next && S.next.tid, dock = S.next && !fresh && S.kind !== "rest";
  const title = S.kind === "plan" ? `${S.day}'s workout` : S.kind === "rest" ? "Rest day" : "Your workout";
  const line = S.finished ? `${S.done} of ${S.total} done` : S.kind === "plan" ? `${S.done} of ${S.total} done, about ${S.minutes} min` : S.kind === "rest" ? `Next session: ${S.nextDay}`
    : S.total ? `${S.done} of ${S.total} done, about ${S.minutes} min` : "";
  const pick = S.kind === "plan" ? "" : `<section class="card m-pick"><h2>Ladders in your workout</h2>
    <p class="sub">${S.kind === "rest" ? "Want to train anyway? Pick ladders below." : "Pick the ladders you want to train, or make a plan and Rep will hold you to it."}</p>
    <div class="row">${ladders().map(L => `<button type="button" class="chip g-${L.group}" data-routine="${L.id}" aria-pressed="${state.routine.includes(L.id)}"><i class="m-dot"></i>${esc(L.name)}</button>`).join("")}</div></section>`;
  const first = !host.firstElementChild;
  keepScroll(() => { host.innerHTML = `
    <div class="m-page${first ? " m-in" : ""}">
    ${m_scene(S, X, title, line)}
    ${fresh ? `<section class="card m-new"><p>New here? A few yes or no questions set every ladder to your level.</p><button type="button" class="btn" data-w="a-start">Find my level</button></section>` : ""}
    ${S.total ? "" : pick}
    <ol class="m-ladder${fresh ? " m-low" : ""}">
      ${m_end("warm", "flame", `Warm up, ${S.warmMin} min`)}
      ${S.items.map(it => it.tid === star ? m_star(it, S, !dock) : m_rung(it, S)).join("")}
      ${m_end("cool", "leaf", `Cool down, ${S.coolMin} min`)}
      ${dock ? m_dock(S.next) : ""}
    </ol>
    ${S.total ? pick : ""}
    <section class="card m-chal"><span class="m-ico m-gold">${icon("target")}</span><div>
      <p class="m-kicker">This week's challenge</p><h3>${esc(C.name)}</h3>
      ${barHtml(C.need ? C.have / C.need : 0, C.done ? "Done!" : `${C.have} of ${C.need}`)}
      ${C.done ? "" : `<p class="sub">${C.daysLeft} day${C.daysLeft === 1 ? "" : "s"} left</p>`}</div></section>
    <section class="card m-menu">
      ${F.items.length ? `<ul class="m-food">${F.items.map(m => `<li><span><b>${esc(m.name)}</b>${m.protein != null ? `<span class="sub">about ${m.protein} g protein</span>` : ""}</span>
        <button type="button" class="link" data-fuel="del" data-k="${m.k}" aria-label="Remove ${esc(m.name)}">Remove</button></li>`).join("")}</ul>` : ""}
      ${F.can ? `<button type="button" class="m-row" data-fuel="scan"${F.busy ? " disabled" : ""}>${m_row("m-green", "food", "Food scanner", F.busy ? "Reading your food…" : "Scan food")}</button>`
        : `<a class="m-row fuel-link" href="${F.link}" target="_blank" rel="noopener">${m_row("m-green", "food", "Food scanner", "Scan food in Claude")}</a>`}
      <button type="button" class="m-row" data-g="open">${m_row("m-purple", "game", "Rep's Arcade", "3 quick games")}</button>
      <button type="button" class="m-row" data-view="plan">${m_row("m-blue", "plan", state.plan ? "See the week" : "Make a plan", state.plan ? `Your goal: ${esc(goalName(state.plan.goals[0]))}` : "Rep will hold you to it")}</button>
    </section>
    <div id="timer" class="card m-timer"></div>
    <button type="button" class="m-reset${wkArmed ? " m-armed" : ""}" data-wreset>${icon("reset")}${wkArmed ? "Tap again to reset" : "Reset workout"}</button>
    </div>`; });
  renderTimer(); renderRep();
}

// The last lines of Today and Log: where progress is kept, and in the installable app the Install button (app-src/app-shell.html puts it there).
// It is one element that moves along with the tab. Never draw it again: the app writes its text once, and the button would be gone.
function renderTop() {
  const tab = ["today", "log"].includes(view) && $("view-" + view), foot = $("app-foot");
  if (tab && foot.parentNode !== tab) tab.append(foot);
}

// the park: sky, rig and grass; over it the level and streak, the day, Rep and what he says
function m_scene(S, X, title, line) {
  const rest = S.kind === "rest", bare = rest || S.finished;
  const side = `<span class="m-side">${yard({ rig: false, ground: 64 })}</span>`;
  return `<header class="m-scene">
    <div class="m-park">${side}<span class="m-mid">${yard({ rig: !bare, ground: 64 })}</span>${side}</div>
    <button type="button" class="m-hud" data-xp aria-expanded="${xpOpen}" aria-label="Level ${X.level}, ${esc(X.rank)}. ${X.xpInto} of ${X.xpNeed} XP. ${X.streak} day streak">
      <span class="m-shield"><svg viewBox="0 0 46 50" aria-hidden="true"><path d="M23 2.5 43 9v15c0 11.500-8 19.500-20 23.500C11 43.500 3 35.500 3 24V9Z" fill="var(--gold)" stroke="var(--out)" stroke-width="3.500" stroke-linejoin="round"/><path d="M23 7.500 38.500 12.500V24c0 8.500-5.500 14.500-15.500 18.500C13 38.500 7.500 32.500 7.500 24V12.500Z" fill="var(--gold-hi)"/></svg><b>${X.level}</b></span>
      ${barHtml(X.xpPct, `${X.xpInto} / ${X.xpNeed} XP`, "m-xpbar")}
      <span class="m-streak">${icon("flame")}<b>${X.streak}</b></span>
    </button>
    ${xpOpen ? `<div class="xp-list card"><h2>Level ${X.level} · ${esc(X.rank)}</h2><p class="sub">A step is worth 50 × its level. Beating your best earns up to 80% of it, mastering it earns the rest. Extra sets don't count, so rest days never cost you.</p>
      ${xpRows().map(r => `<button type="button" class="m-xp g-${r.group}" data-ladder="${r.tid}"><span>${esc(r.name)}</span><span class="num">${r.got} / ${r.all} XP</span>${barHtml(r.got / r.all)}</button>`).join("")}</div>` : ""}
    <div class="m-stage">
      <h1 class="out">${title}</h1>
      ${line ? `<p class="m-pill">${line}</p>` : ""}
      ${S.finished ? `<div class="m-sign"><i></i><p class="wood">That's today done</p></div>` : ""}
      <button type="button" id="mascot" data-mascot aria-label="Talk to Rep"></button>
      <p id="m-bubble" class="say" role="status"></p>
    </div></header>`;
}

// Start for the next exercise: it floats above the bottom bar for as long as the ladder is on the screen, so it never has to be looked for
function m_dock(it) {
  return `<li class="m-dock"><button type="button" class="btn m-start" data-focus="${it.tid}:${it.i}" aria-label="Start ${esc(it.name)}">${icon("play", "ic solid")}<span><b>Start</b><small>${esc(it.name)}</small></span></button></li>`;
}

// the first and last rung: warm-up and cool-down
function m_end(kind, ico, label) {
  return `<li><button type="button" class="wood m-rung m-end m-${kind}" data-w="${kind}"><span class="m-badge">${icon(ico)}</span><b>${label}</b><span class="m-round">${icon("play", "ic solid")}</span></button></li>`;
}

// an exercise plank: the plank opens the step, the round button starts it
function m_rung(it, S) {
  const state_ = it.complete ? "Ladder complete" : it.doneToday ? "Done" : it.goalWords;
  return `<li class="wood m-rung g-${it.group}${it.doneToday || it.complete ? " m-done" : ""}">
    <button type="button" class="m-open" data-open="${it.tid}" aria-label="${esc(it.name)}, ${state_}, ${it.pct}% there. How to do it">
      <span class="m-thumb">${moveTile(it.tid, it.i, 54)}${it.doneToday || it.complete ? `<i class="m-tick">${icon("check")}</i>` : ""}</span>
      <span class="m-text"><b>${esc(it.name)}</b><span>${state_}${it.complete ? "" : ` · ${it.pct}% there`}</span>
        ${it.why && S.kind === "plan" && !it.doneToday ? `<em class="tag">${esc(it.why)}</em>` : ""}${it.swap ? `<small>${esc(it.swap)}</small>` : ""}</span></button>
    ${it.complete ? "" : `<button type="button" class="m-round" data-focus="${it.tid}:${it.i}" aria-label="${it.doneToday ? "Go again" : "Start"}: ${esc(it.name)}">${icon(it.doneToday ? "reset" : "play", it.doneToday ? "ic" : "ic solid")}</button>`}</li>`;
}

// the next exercise: a card roped to the rails, Rep doing the move on a stage in the group's colour
function m_star(it, S, ownStart) {
  const knot = `<svg viewBox="0 0 28 44" aria-hidden="true"><path d="M14 12V36" class="m-r0"/><path d="M14 12V36" class="m-r1"/><path d="M4 5l20 4M4 11l20 4" class="m-r0"/><path d="M4 5l20 4M4 11l20 4" class="m-r1"/><circle cx="14" cy="36" r="5.500"/></svg>`;
  return `<li class="m-star g-${it.group}"><span class="m-knot m-l">${knot}</span><span class="m-knot m-r">${knot}</span>
    <article class="card">
      <div class="m-show">${figStep(it.tid, it.i, "fig", true)}${it.why && S.kind === "plan" ? `<span class="m-why">${esc(it.why)}</span>` : ""}</div>
      <h2>${esc(it.name)}</h2>
      <p class="m-goal">${it.goalWords}</p>
      ${barHtml(it.pct / 100, `${it.pct}% there`, "m-pct")}
      ${it.aim ? `<p class="m-aim">${icon("target")}<span>Last time ${it.aim.last.join(", ")}. <b>Aim for ${it.aim.goal.join(", ")}.</b></span></p>` : ""}
      ${it.swap ? `<p class="m-aim">${icon("info")}<span>${esc(it.swap)}</span></p>` : ""}
      ${ownStart ? `<button type="button" class="btn tint m-start" data-focus="${it.tid}:${it.i}" aria-label="Start ${esc(it.name)}">${icon("play", "ic solid")}<span>Start</span></button>` : ""}
      <button type="button" class="btn alt" data-open="${it.tid}">How to do it</button>
    </article></li>`;
}

// the inside of a row on the menu card
function m_row(tone, ico, name, note) {
  return `<span class="m-ico ${tone}">${icon(ico)}</span><span class="m-text"><b>${name}</b><span>${note}</span></span>${icon("next", "ic m-go")}`;
}

// the rest timer and hold stopwatch, its bar driven by --p
function renderTimer() {
  const t = $("timer"); if (!t) return;
  t.classList.toggle("m-run", !!clock.mode);
  t.innerHTML = `<div class="m-time"><h2>${icon("timer")}${clock.mode === "rest" ? "Resting" : clock.mode === "hold" ? "Holding" : "Rest timer"}</h2><span class="clock big num">${mmss(clockSecs())}</span></div>
    <span class="m-fuse" aria-hidden="true"><i></i></span>
    <div class="m-chips">${[60, 90, 120, 180].map(d => `<button type="button" class="chip" data-rest="${d}" aria-pressed="${clock.mode === "rest" && clock.dur === d * 1000}">${d}s</button>`).join("")}
      <button type="button" class="chip m-wide" data-hold>${icon(clock.mode === "hold" ? "pause" : "clock")}${clock.mode === "hold" ? "Stop" : "Time a hold"}</button>${clock.mode ? `<button type="button" class="chip m-wide" data-stop>Reset</button>` : ""}</div>`;
  renderTimerFace();
}
