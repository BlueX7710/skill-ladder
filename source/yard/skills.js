// ---- Design A, The Yard: Skills (the row of stations), one ladder (the climb), one step (the card)

// ---- Skills as a list: six stations under hanging wooden signs
function k_card(L) {
  const state = L.complete ? " k-full" : L.locked ? " k-shut" : "";
  return `<button type="button" class="k-card g-${L.group}${state}" data-ladder="${L.id}">
    <span class="k-stage${L.locked ? " k-grey" : ""}">${figStep(L.id, L.cur, "fig", false)}
      ${L.locked ? `<i class="k-disc">${icon("lock")}</i>` : L.complete ? `<i class="k-badge k-won">${icon("star")}</i>` : `<i class="k-badge" aria-hidden="true">${L.cur + 1}</i>`}</span>
    <span class="k-info"><b>${esc(L.name)}</b>
      ${L.locked ? `<span class="k-after">Opens after ${esc(L.locked.step)}</span>` : L.complete ? barHtml(1, "Complete", "k-gold") : barHtml(L.pct, `${L.level} of ${L.n}`)}</span></button>`;
}
// ---- Skills: the big tree in the park. Up is harder: every step hangs at the level the app gives it, easy ones by the grass, the hardest in the top.
// A limb is a muscle group, a twig a ladder, a fruit a step; what you have mastered is in bloom. From far away every twig carries one coin, the skill it is named after, at the level of that skill.
// Map units: x from the trunk to the right, y from the grass up. Level 1 is at `low`; half a level is row[0] high up to level 4, where most of the steps are, and row[1] above that.
const k_park = { u: 1.483, near: .42, seen: false, at: null, map: null, col: 88, low: 640, row: [188, 146], gap: 110,
  // the ladders from left to right, and how far up in its row each one hangs (0 to a half): so a name always has room between its neighbours (worked out)
  lift: { legs: .424, jump: .126, nordic: .018, plank: .178, df: .31, lsit: .086, back: .325, flag: .408, head: .201, tumble: .455, elbow: .436, hs: .058, dip: .109, hspu: .446, pl: .356, push: .243, bars: .077, mu: .121, pull: .52, fl: .485, bl: .52, shoulder: .157, pike: .117, bridge: .52 },
  // the trunk and a limb for every group: [the way, how thick at its foot and at its tip]
  wood: { trunk: [[[26, -96], [12, 80], [-6, 230], [2, 380], [-10, 470]], 190, 98],
    Legs: [[[-10, 70], [-165, 214], [-418, 300], [-682, 366], [-880, 436], [-1056, 506]], 78, 21], Core: [[[-6, 220], [-132, 346], [-297, 412], [-495, 452], [-660, 486], [-796, 520]], 66, 19],
    Balance: [[[-4, 372], [-77, 452], [-187, 488], [-348, 520]], 57, 18], Push: [[[0, 372], [66, 456], [187, 490], [359, 518]], 57, 18],
    Pull: [[[6, 220], [143, 346], [319, 420], [495, 466], [667, 506]], 66, 19], Mobility: [[[14, 70], [187, 214], [440, 300], [682, 366], [880, 436], [1056, 506]], 78, 21] },
  sign: { Legs: [-924, 262], Core: [-572, 262], Balance: [-205, 262], Push: [185, 262], Pull: [550, 262], Mobility: [913, 262] },
  // the 24 coins: the step in its picture, how far it hangs beside its twig and above its level (worked out so that nothing touches), and its name where that is not the ladder's
  coin: { push: [3, 52, -5], pull: [4, -34, 85], mu: [6, 60, -8], hs: [6, -200, -15], hspu: [3, 25, -26], lsit: [4, -56, -11], fl: [5, 0, -7], bl: [5, 151, -1], pl: [5, 3, 5], legs: [6, 74, -5], df: [5, 70, 53], flag: [5, 137, -1], nordic: [5, -82, 4], pike: [4, -28, 117], bridge: [3, -107, -143], shoulder: [1, 8, -9],
    elbow: [4, 251, 6], head: [4, 29, 0], tumble: [2, -106, 17], bars: [0, 76, -76], plank: [1, -50, -5], back: [1, 42, -15], dip: [2, -34, -1], jump: [4, 8, -4] },
  tuft: { nordic: 1, fl: 1, bl: 1 },          // coins that hang out of the crown, on leaves of their own
  say: { pike: "Pike", shoulder: "Shoulders" },
  tier: [[-1102, 305], [-1102, 999], [-1102, 1653], [-1102, 2394], [-1102, 2697]] };        // where the names of the five storeys stand, from level 1 up
const k_rnd = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// the height of a level on the map, and the level at a height
const k_y = L => k_park.low + (L < 4 ? (L - 1) * 2 * k_park.row[0] : 6 * k_park.row[0] + (L - 4) * 2 * k_park.row[1]);
const k_at = y => { const h = y - k_park.low, k = 6 * k_park.row[0]; return Math.max(1, Math.min(10, h < k ? 1 + h / 2 / k_park.row[0] : 4 + (h - k) / 2 / k_park.row[1])); };

// where everything is, worked out once
function k_map() {
  if (k_park.map) return k_park.map;
  // nothing that grows is straight
  const bend = ([x, y]) => [x + 10 * Math.sin(y / 210 + x * .0021), y + 8 * Math.sin(x / 190)], ids = Object.keys(k_park.lift), M = { x: {}, at: {}, stem: {}, tag: {}, coin: {}, wood: {}, sign: {}, tier: [], crown: TIERS.map(() => []), tuft: TIERS.map(() => []) }, up = {}, tierAt = y => TIERS.reduce((n, t, k) => k_at(y) >= t[0] ? k : n, 0);
  for (const [g, [P, a, b]] of Object.entries(k_park.wood)) M.wood[g] = [k_line(P.map(bend)), a, b];
  for (const id of [...ids.filter(id => !T[id].prereq), ...ids.filter(id => T[id].prereq)]) {
    // a step hangs at its level. Of two that are equally hard the second hangs above the first, and a ladder that opens later starts above the step that opens it
    const pre = T[id].prereq, x = M.x[id] = (ids.indexOf(id) - (ids.length - 1) / 2) * k_park.col, lift = k_park.lift[id]; let y = pre ? up[pre[0]][pre[1]] + 75 - k_park.gap : -1e9;
    up[id] = LEVEL[id].map(L => y = Math.max(y + k_park.gap, k_y(L) + lift * k_park.row[L < 4 ? 0 : 1]));
    M.at[id] = up[id].map(y => bend([x, y])); M.tag[id] = bend([x, up[id][0] - 98]);
    // the twig: from its limb, or out of the step that opens it, and then winding up behind its fruits
    const way = [], n = up[id].length; if (pre) { const a = M.x[pre[0]], b = up[pre[0]][pre[1]], h = up[id][0] - b; way.push([a, b], [a + (x - a) * .4, b + h * .16], [a + (x - a) * .86, b + h * .5]); } else { const f = k_on(M.wood[T[id].group][0], x); way.push([x, f - 6], [x + 6, (f + up[id][0]) / 2]); }
    up[id].forEach((y, i) => { if (i && y - up[id][i - 1] > 190) way.push([x + (i % 2 ? 11 : -11), (y + up[id][i - 1]) / 2]); way.push([i === n - 1 ? x : x + (i % 2 ? -11 : 11), y]); });
    M.stem[id] = way.map(bend); const [s, dx, dy] = k_park.coin[id]; M.coin[id] = bend([x + dx, k_y(LEVEL[id][s]) + dy]);
    if (k_park.tuft[id]) { const [a, b] = M.coin[id]; M.tuft[tierAt(k_y(LEVEL[id][s]) + 1)].push([[a - 110, b - 74], [a + 110, b - 74], [a + 70, b + 74], [a - 70, b + 74]]); }
    M.at[id].forEach(p => M.crown[tierAt(p[1])].push([p[0] * (1.02 - .15 * ((k_at(p[1]) - 3.6) / 3) ** 2), p[1]]));
  }
  YARD.forEach(([g]) => { M.sign[g] = bend(k_park.sign[g]); }); M.tier = TIERS.map(([, name], k) => [name, k_park.tier[k][0], k_park.low + k_park.tier[k][1]]);
  const all = Object.values(M.at).flat(), xs = all.map(p => p[0]);
  return k_park.map = Object.assign(M, { left: Math.min(...xs) - 98, right: Math.max(...xs) + 98, top: Math.max(...all.map(p => p[1])) + 110 });
}
// how high a line is at x
const k_on = (L, x) => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]]; if ((a[0] - x) * (b[0] - x) <= 0) return a[1] + (b[1] - a[1]) * (b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0])); } return L[L.length - 1][1]; };
// a smooth line through points, as many short straight pieces, each with how far along it is
function k_line(P) {
  const out = []; let run = 0, last = null;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c;
    for (let k = i ? 1 : 0; k <= 7; k++) { const t = k / 7, t2 = t * t, t3 = t2 * t, q = [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3));
      if (last) run += Math.hypot(q[0] - last[0], q[1] - last[1]); out.push([q[0], q[1], run]); last = q; } }
  return out;
}
// a limb that gets thinner: the outline of a line, w0 thick at its foot and w1 at its tip; `to` stops it part of the way, `side` moves it across
function k_limb(L, w0, w1, X, Y, { to = 1, from = 0, grow = 0, side = 0, slim = 1 } = {}) {
  const len = L[L.length - 1][2], end = Math.max(from + 1, len * to), S = L.filter(p => p[2] >= from && p[2] <= end), l = [], r = [];
  if (!S.length) S.push(L.find(p => p[2] >= from));
  const z = S[S.length - 1], b1 = L.find(p => p[2] > end); if (b1) { const u = (end - z[2]) / (b1[2] - z[2] || 1); S.push([z[0] + (b1[0] - z[0]) * u, z[1] + (b1[1] - z[1]) * u, end]); }
  S.forEach((p, k) => { const a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n, w = (w0 + (w1 - w0) * p[2] / len) * slim, h = w / 2 + grow, o = w * side;
    l.push([p[0] + nx * (o + h), p[1] + ny * (o + h)]); r.unshift([p[0] + nx * (o - h), p[1] + ny * (o - h)]); });
  const e = S[S.length - 1], we = ((w0 + (w1 - w0) * e[2] / len) * slim) / 2 + grow, ws = ((w0 + (w1 - w0) * S[0][2] / len) * slim) / 2 + grow, pt = p => `${Math.round(X(p[0]))} ${Math.round(Y(p[1]))}`, p1 = p => `${r1(X(p[0]))} ${r1(Y(p[1]))}`, f = w0 > 20 ? pt : p1;
  return `M${l.map(f).join("L")}A${r1(we)} ${r1(we)} 0 0 1 ${f(r[0])}L${r.slice(1).map(f).join("L")}A${r1(ws)} ${r1(ws)} 0 0 1 ${f(l[0])}Z`;
}
// a cloud of leaves round a set of points: everything between them, and a ring of bumps
function k_cloud(P, seed, X, Y) {
  const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = Q => { const h = []; Q.forEach(p => { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); }); h.pop(); return h; };
  const H = [...half(S), ...half([...S].reverse())], c = (x, y, r) => `<circle cx="${Math.round(X(x))}" cy="${Math.round(Y(y))}" r="${Math.round(r)}" stroke-width="0"/>`; let n = seed, out = `<path d="M${H.map(p => `${Math.round(X(p[0]))} ${Math.round(Y(p[1]))}`).join("L")}Z" stroke-width="164" stroke-linejoin="round"/>`;
  H.forEach((a, k) => { const b = H[(k + 1) % H.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len, m = Math.max(1, Math.round(len / 124));
    for (let j = 0; j < m; j++) { n++; const u = (j + .3 + k_rnd(n) * .4) / m, o = 34 + k_rnd(n + 200) * 20; out += c(a[0] + (b[0] - a[0]) * u + nx * o, a[1] + (b[1] - a[1]) * u + ny * o, 76 + k_rnd(n + 400) * 26); } });
  return out;
}

// a blossom of five petals as one outline, and its heart; z = how large, a = how far it is turned
function k_flower(x, y, z, a) {
  const at = k => { const t = (a + 36 + 72 * k) * Math.PI / 180; return `${r1(x + 11.5 * z * Math.sin(t))} ${r1(y - 11.5 * z * Math.cos(t))}`; }, r = r1(6.8 * z), h = r1(5 * z);
  return [`M${at(0)}${[1, 2, 3, 4, 5].map(k => `A${r} ${r} 0 0 1 ${at(k)}`).join("")}Z`, `M${r1(x - h)} ${r1(y)}a${h} ${h} 0 1 0 ${r1(2 * h)} 0a${h} ${h} 0 1 0 ${r1(-2 * h)} 0Z`];
}
// the picture: leaves, wood, blossom
function k_paint(X, Y) {
  const M = k_map(); let n = 0, shade = "", wood = "", grain = "", sap = "", bloom = "", hearts = "";
  const crown = M.crown.map((P, k) => { let tuft = "";
    P.forEach(([x, y], i) => { const q = k_rnd(i * 7 + k * 91); if (q < .72) return; const r = 24 + q * 22, cx = X(x + 40), cy = Y(y + 44), s = Math.round(r * .8); tuft += `<path d="M${Math.round(cx - r)} ${Math.round(cy)}q${s >> 3} ${-s} ${s} ${-s}"/>`; });
    return `<g class="k-crown k-s${k}" style="--n:${k}"><g id="k-c${k}">${[P, ...M.tuft[k]].map((q, i) => k_cloud(q, k * 50 + i * 17, X, Y)).join("")}</g><use href="#k-c${k}" class="k-dark" y="26"/><use href="#k-c${k}" class="k-rim"/><use href="#k-c${k}" class="k-leaf" x="7" y="11"/><g class="k-hi">${tuft}</g></g>`; });
  const branch = (L, a, b, o = 1) => { shade += `<path d="${k_limb(L, a, b, x => X(x) + 3 * o, y => Y(y) + 4 * o, { grow: 1.5 * o })}"/>`; wood += `<path d="${k_limb(L, a, b, X, Y)}"/>`; };
  const layer = () => { const g = `<g class="k-shade">${shade}</g><g class="k-bark">${wood}</g>`; shade = wood = ""; return g; };
  Object.values(M.wood).reverse().forEach(([L, a, b]) => { branch(L, a, b, 1.5); grain += `<path d="${k_limb(L, a, b, X, Y, { side: .24, slim: .18 })}"/>`; });
  // the roots
  [[[-16, 70], [-90, -26], [-210, -84]], [[50, 70], [116, -20], [236, -80]], [[4, 40], [-14, -56], [-56, -116]]].forEach(P => branch(k_line(P), 74, 10, 1.5));
  const trunk = layer();
  Object.keys(M.at).forEach(id => { const L = ladder(id), W = k_line(M.stem[id]), graft = !!T[id].prereq, a = graft ? 13 : 16, b = 8, at = M.at[id], len = W[W.length - 1][2], x0 = M.x[id];
    branch(W, a, b);
    // how far you have come on this twig, along the wood
    const from = graft ? W[21][2] : 0, along = i => { let best = W[0], d = 1e9; W.forEach(p => { if (p[2] < from) return; const e = Math.abs(p[1] - at[i][1]); if (e < d) { d = e; best = p; } }); return best[2]; };
    const part = L.complete ? 0 : mastery(id, L.cur).pct, low = L.level ? along(L.level - 1) : 0, to = L.complete ? len : low + (along(L.cur) - low) * part;
    if (!L.locked && (L.level || part)) sap += `<g class="g-${L.group}"><path d="${k_limb(W, a, b, X, Y, { to: Math.min(1, to / len), from: 18, slim: .56 })}"/></g>`;
    // a mastered step is in bloom, mostly on the side away from the twig
    let petals = ""; at.slice(0, L.level).forEach(([x, y], i) => { n++; const s = Math.sign(x - x0) || 1; [[s * 40, 10, 1], [s * 26, 36, .86], [-s * 30, 28, .7], [s * 50, -16, .66]].forEach(([dx, dy, z], k) => { const q = n * 5 + k * 31, [p, h] = k_flower(X(x + dx + k_rnd(q) * 8 - 4), Y(y + dy + k_rnd(q + 5) * 8 - 4), z, k_rnd(q + 9) * 72); petals += p; hearts += h; }); });
    if (petals) bloom += `<path class="k-petal g-${L.group}" d="${petals}"/>`; });
  return `${crown.join("")}<g class="k-twigs">${layer()}</g>${trunk}<g class="k-grain">${grain}</g><g class="k-sap">${sap}</g><g class="k-bloom">${bloom}<path class="k-heart" d="${hearts}"/></g>`;
}
// a name on its fruit: words with a hyphen stay whole
const k_wide = ["plank:2"], k_name = s => esc(s).replace(/\S*-\S*/g, w => w.length < 14 ? `<i class="k-w">${w}</i>` : w);
function k_fruit(id, i, X, Y, L, now) {
  const [x, y] = k_map().at[id][i], st = statusOf(id, i), here = st === "cur" && !L.locked, name = step(id, i).name, last = i === L.n - 1;
  return `<button type="button" class="tn g-${L.group} ${st}${here ? " here" : ""}${here && now ? " now" : ""}${last ? " last" : ""}${L.locked ? " shut" : ""}${k_wide.includes(id + ":" + i) ? " wide" : ""}${sel && sel.t === id && sel.i === i ? " sel" : ""}" style="left:${r1(X(x))}px;top:${r1(Y(y))}px${here ? `;--at:${mastery(id, i).pct.toFixed(3)}` : ""}" data-t="${id}" data-i="${i}" aria-label="${esc(L.name)}: ${esc(name)}, ${st === "done" ? "mastered" : here ? "you are here" : "coming up"}"><i class="k-nut">${L.locked && !i ? icon("lock") : ""}</i>${st === "done" ? `<i class="k-ok">${icon("check")}</i>` : ""}<span class="tnm">${k_name(name)}</span></button>`;
}
// how hard the skill is that a ladder is named after
const k_skill = id => LEVEL[id][k_park.coin[id][0]];
// a skill on the whole tree: the move on a coin, its name on a plate, and a ring that fills with every step you master
function k_coin(id, X, Y, L, now, n) {
  const [x, y] = k_map().coin[id];
  return `<button type="button" class="k-coin g-${L.group}${L.locked ? " shut" : L.complete ? " full" : ""}${now ? " now" : ""}" style="left:${r1(X(x))}px;top:${r1(Y(y))}px;--at:${(L.level / L.n).toFixed(3)};--n:${n}" data-coin="${id}" aria-label="${esc(L.name)}, level ${k_skill(id)}, ${L.level} of ${L.n} mastered${L.locked ? ", locked" : now ? ", in today's workout" : ""}. Go closer"><i class="k-face">${figStep(id, k_park.coin[id][0], "fig", false)}</i>${L.locked || L.complete ? `<i class="k-pin">${icon(L.locked ? "lock" : "star")}</i>` : ""}<b><span>${(k_park.say[id] || L.name).split(" ").map(esc).join("<br>")}</span></b></button>`;
}
const k_ico = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const k_TREE = k_ico("M12 21.500v-8M12 17l3.500-2.500M7.500 13.500a4 4 0 0 1-1.200-7.700 5.800 5.800 0 0 1 11.400 0 4 4 0 0 1-1.200 7.700Z"), k_LIST = k_ico("M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11");
const k_count = (l, all) => l.reduce((n, id) => [n[0] + all[id].level, n[1] + all[id].n], [0, 0]);

function k_wood() {
  const host = $("lanes"), X0 = totals(), all = Object.fromEntries(ladders().map(L => [L.id, L])), M = k_map(), cw = innerWidth, ch = innerHeight, today = todayIds().filter(id => !trainedToday(id));
  const px = v => { const p = document.createElement("i"); p.style.cssText = `position:absolute;visibility:hidden;height:${v}`; document.body.append(p); const h = p.offsetHeight; p.remove(); return h; };
  // room at the foot for "Find my level", and for a workout that was put aside: its bar lies there
  const aside = k_park.aside = !!(fo && fo.min), whole = k_park.seen && Math.abs(treeZoom - k_park.z0) < 1e-6;
  const top = k_park.sky = px("calc(var(--safe-t) + 92px)"), foot = k_park.soil = px(`calc(var(--navh) + var(--safe-b) + var(--host-badge) + ${isNew() ? aside ? 146 : 76 : aside ? 46 : 30}px)`);
  // the whole tree fits the screen between the title and the bottom bar, but never so small that you cannot read the names: on a short screen it scrolls
  const u = k_park.u, z0 = Math.max(.1, Math.min((cw - 4) / (M.right - M.left), .312, Math.max((ch - top - foot) / M.top, .162))), fits = M.top * z0 + top + foot <= ch + 1, W = cw / z0, H = Math.max(ch, M.top * z0 + top + foot) / z0, x0 = (M.left + M.right) / 2 - W / 2, base = H - foot / z0 - Math.max(0, (H - (top + foot) / z0 - M.top) * .3);
  const X = x => x - x0, Y = y => base - y; Object.assign(k_park, { X, Y, x0, base, z0, W, H, cw, ch });
  const was = k_park.at; ZMIN = z0; ZMAX = 1.3; if (!k_park.seen || whole) treeZoom = z0; treeZoom = Math.max(z0, Math.min(ZMAX, treeZoom)); const z = treeZoom;
  const hint = !isNew() && !k_park.used;      // Rep says it at the foot of the tree; when that is not on the screen, it stands beside the title
  const land = 1313 * u, lw = 1 + 2 * Math.max(0, Math.ceil((W / land - 1) / 2));
  host.innerHTML = `<div class="k-park" style="--u:${u}"><div class="tree-scroll k-scroll" aria-label="Skill tree"><div class="tree-sizer" data-w="${W}" data-h="${H}" style="width:${W * z}px;height:${H * z}px"><div class="tree${k_park.seen ? "" : " k-grow"}" style="width:${W}px;height:${H}px;transform:scale(${z})">
      <div class="k-sky" style="left:${W / 2 + 40 / z0}px;top:${46 / z0}px">${yard({ rig: false })}</div>${[[-964, 3230, 312], [990, 3420, 222], [-1023, 470, 193]].map(([x, y, w]) => `<i class="k-puff" style="left:${X(x)}px;top:${Y(y)}px;width:${w}px">${k_cloudSvg()}</i>`).join("")}
      <div class="k-land" style="left:${W / 2 - land * lw / 2}px;width:${land * lw}px;top:${base - land * 300 / 390}px">${Array.from({ length: lw }, () => `<span>${yard({ rig: false, ground: 6 })}</span>`).join("")}</div><i class="k-lawn" style="top:${base - 6}px"></i>
      <svg class="k-art" width="${W}" height="${H}" viewBox="0 0 ${r1(W)} ${r1(H)}" aria-hidden="true">${k_paint(X, Y)}</svg>
      ${isNew() ? "" : `<span class="k-rep" style="left:${X(270)}px;top:${Y(-94)}px">${repSvg("happy")}</span>`}${hint && fits ? `<span class="k-hint" style="left:${X(399)}px;top:${Y(-60)}px">Tap a skill!</span>` : ""}
      ${Object.keys(M.at).map(id => T[id].steps.map((_, i) => k_fruit(id, i, X, Y, all[id], today.includes(id))).join("")).join("")}
      ${Object.entries(M.tag).map(([id, [x, y]]) => `<button type="button" class="k-tag wood${all[id].locked ? " shut" : ""}" style="left:${X(x)}px;top:${Y(y)}px" data-ladder="${id}" aria-label="${esc(all[id].name)} ladder, ${all[id].level} of ${all[id].n} mastered"><b>${esc(all[id].short)}</b><span>${all[id].locked ? icon("lock") : ""}${all[id].level} of ${all[id].n}</span></button>`).join("")}
      ${M.tier.map(([name, x, y], k) => `<span class="k-tier out" style="left:${X(x)}px;top:${Y(y)}px;--n:${k}" aria-hidden="true">${name}</span>`).join("")}
      ${Object.keys(M.at).sort((a, b) => k_skill(a) - k_skill(b)).map((id, n) => k_coin(id, X, Y, all[id], today.includes(id), n)).join("")}
      ${YARD.map(([g, l], k) => { const [a, b] = k_count(l, all), [x, y] = M.sign[g]; return `<button type="button" class="k-board wood g-${g}" style="left:${X(x)}px;top:${Y(y)}px;--n:${k}" data-limb="${g}" aria-label="${g}, ${a} of ${b} mastered. Go closer"><b>${g}</b></button>`; }).join("")}
    </div></div></div>
    <header class="k-hud"><div class="k-title"><h1 class="out">Skills</h1>${hint && !fits ? `<span class="k-hint k-up">Tap a skill!</span>` : ""}${barHtml(X0.mastered / X0.steps, `${X0.mastered} of ${X0.steps} mastered`, "k-total")}</div>
      <button type="button" class="btn alt k-whole2" data-zoom="fit">${k_TREE}<span>Whole tree</span></button><p class="k-where wood"></p>
      <div class="k-tools">${isNew() ? "" : `<button type="button" class="ib k-level" data-w="a-start" aria-label="Find my level again">${icon("target")}</button>`}<button type="button" class="ib" data-mode="list" aria-label="Show the ladders as a list">${k_LIST}</button></div></header>
    <button type="button" class="btn alt k-mine" data-to="" hidden>${icon("down")}<span></span></button>
    ${isNew() ? `<div class="k-new"><button type="button" class="btn" data-w="a-start">${icon("target")}Find my level</button></div>` : ""}</div>`;
  const park = host.firstElementChild, sc = park.querySelector(".k-scroll"), tree = sc.querySelector(".tree"), where = park.querySelector(".k-where"), mine = park.querySelector(".k-mine"), title = park.querySelector(".k-title");
  const follow = () => { if (!fits) title.style.transform = `translateY(${-Math.round(zLive ? zLive.sy - zLive.ty : sc.scrollTop)}px)`; };
  // Rep is drawn on a fruit only while it is on the screen, or nearly, and only close by: a whole tree of moving figures would keep a phone busy
  const seen = new Set(), draw = () => { if (!park.classList.contains("far")) seen.forEach(b => { if (b.querySelector(".fig")) return; const here = b.classList.contains("here"); b.firstElementChild.insertAdjacentHTML("afterbegin", figStep(b.dataset.t, +b.dataset.i, "fig", here)); if (here) rest(b.querySelector(".fig")); }); };
  // on the steps you are on Rep does the move for some seconds, whole rounds of it, and then holds still
  const rest = f => { const a = f?.querySelector("[dur]"); if (!a) return; const d = parseFloat(a.getAttribute("dur")) || 2, end = Math.ceil(6 / d) * d; setTimeout(() => { if (f.isConnected) { f.pauseAnimations(); f.setCurrentTime(end); } }, end * 1000); };
  k_park.io?.disconnect(); const io = k_park.io = new IntersectionObserver(l => { l.forEach(e => { if (e.isIntersecting) seen.add(e.target); else { seen.delete(e.target); e.target.querySelector(".fig")?.remove(); } }); draw(); }, { root: sc, rootMargin: "90px" });
  const zoomed = () => { const v = zLive ? zLive.z : treeZoom, far = v < k_park.near; park.classList.toggle("mid", !far && v < .72); if (park.classList.toggle("far", far) === false) draw(); if (!zLive) park.style.setProperty("--z", v); follow(); };
  zoomed(); new MutationObserver(zoomed).observe(tree, { attributes: true, attributeFilter: ["style"] });
  // the sign at the top names the limb you are looking at, and how hard it is up there
  const flat = YARD.flatMap(([g, l]) => l.flatMap(id => M.at[id].map(p => [X(p[0]), Y(p[1]), g])));
  const look = () => { const [x, y] = k_park.at || [W / 2, H / 2]; let g = "", d = 1e9; flat.forEach(p => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; g = p[2]; } });
    const lv = Math.floor(k_at(base - y) + .2), key = g + lv; if (where.dataset.g !== key) { where.dataset.g = key; where.className = `k-where wood g-${g}`; where.innerHTML = `<b>${g}</b><span>Level ${lv}, ${tierOf(lv)}</span>`; }
    // a ladder is taller than the screen: when the step you are on is out of sight, a button takes you there
    const L = all[k_park.last], p = L && !L.complete && M.at[L.id][L.cur], sx = p && X(p[0]) * treeZoom - sc.scrollLeft, sy = p && Y(p[1]) * treeZoom - sc.scrollTop, out = !p ? "" : sy < top - 4 ? "up" : sy > ch - foot + 14 ? "down" : sx < 10 ? "left" : sx > cw - 10 ? "right" : "";
    if (mine.dataset.to !== out) { mine.dataset.to = out; mine.hidden = !out; mine.lastElementChild.textContent = L?.locked ? "First step" : "Your step"; } };
  const c = was || [W / 2, fits ? H / 2 : 0]; sc.scrollTo({ left: c[0] * z - cw / 2, top: c[1] * z - ch / 2, behavior: "instant" }); look();
  sc.addEventListener("scroll", () => { follow(); if (!zLive) { k_park.at = [(sc.scrollLeft + cw / 2) / treeZoom, (sc.scrollTop + ch / 2) / treeZoom]; look(); } }, { passive: true });
  // back to the whole tree, and on a short screen to the part of it you came from
  park.querySelector(".k-whole2").addEventListener("click", e => { e.stopPropagation(); const [x, y] = k_park.at || [W / 2, H / 2]; k_fly(x, y, z0, `[data-coin="${k_park.last || "push"}"]`); });
  mine.addEventListener("click", e => { e.stopPropagation(); const L = all[k_park.last], [x, y] = M.at[L.id][L.cur]; k_fly(X(x), Y(y), treeZoom, `.tn[data-t="${L.id}"][data-i="${L.cur}"]`); });
  bindZoomGestures(sc); k_park.seen = true;
  sc.querySelectorAll(".tn").forEach(b => io.observe(b));
}
// glide to a point of the map at a zoom, like a camera on a crane; `to` is what the keyboard goes on from there, as what it was on is gone
function k_fly(x, y, z, to = "", dur = 640) {
  if (!k_park.used) { k_park.used = true; try { localStorage.setItem("skill-ladder-tree", "1"); } catch (e) {} document.querySelector(".k-hint")?.remove(); }
  const L = liveStart(); if (!L) return; cancelAnimationFrame(zAnim); clearTimeout(zSettle); z = Math.min(ZMAX, Math.max(ZMIN, z)); L.goal = z; if (z >= k_park.near) document.querySelector(".k-park")?.style.setProperty("--z", z);      // names have their size for the end of the flight from the start
  const z1 = L.z, [ax, ay] = liveAt(L, L.cw / 2, L.ch / 2), t0 = performance.now(), D = RM ? 0 : dur, keys = to && window.event?.detail === 0;      // a click without a finger or a mouse
  const go = now => { const u = D ? Math.min(1, (now - t0) / D) : 1, e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, q = z1 * Math.pow(z / z1, e), k = Math.abs(z - z1) < .004 ? e : (1 / z1 - 1 / q) / (1 / z1 - 1 / z);
    liveSet(L, q, ax + (x - ax) * k, ay + (y - ay) * k, L.cw / 2, L.ch / 2, true);
    if (u < 1) zAnim = requestAnimationFrame(go); else { k_park.at = [x, y]; liveEnd(); if (keys) document.querySelector(to)?.focus({ preventScroll: true }); } };
  zAnim = requestAnimationFrame(go);
}
try { k_park.used = !!localStorage.getItem("skill-ladder-tree"); } catch (e) {}                 // whether someone has found out how to get closer
// closer to one limb: its ladders side by side, as high up as you are; or to the skill you tapped, with as much of the way between it and your step as there is room for
function k_visit(g, id) {
  const M = k_map(), all = YARD.find(y => y[0] === g)[1].map(ladder), z = Math.min(1, innerWidth / 424, id ? 1 : Math.max(.8, innerWidth / ((all.length - 1) * k_park.col + 104))), room = (innerHeight - k_park.sky - k_park.soil + 34) / z, open = all.filter(L => !L.locked && !L.complete), mean = l => l.reduce((a, b) => a + b, 0) / l.length, now = L => M.at[L.id][L.cur];
  let x, y, L, i;
  if (id) { L = all.find(L => L.id === id); i = k_park.coin[id][0]; const [sx, sy] = M.at[id][i]; x = sx; y = Math.max(sy - room / 2 + 96, Math.min(sy + room / 2 - 130, (sy + now(L)[1]) / 2)); }
  else { const l = open.length ? open : all, xs = all.map(L => now(L)[0]); L = l.find(L => todayIds().includes(L.id)) || l[0]; i = L.cur; x = (Math.min(...xs) + Math.max(...xs)) / 2; y = mean(l.map(L => now(L)[1])); }
  // the middle of what is free between the buttons at the top and the bar below
  const mid = (k_park.sky - 12 + innerHeight - k_park.soil + 22) / 2;
  k_park.last = L.id; k_fly(k_park.X(x), k_park.Y(y) + (innerHeight / 2 - mid) / z, z, `.tn[data-t="${L.id}"][data-i="${i}"]`);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-limb]"); if (b) return k_visit(b.dataset.limb);
  const c = e.target.closest("[data-coin]"); if (c) return k_visit(YARD.find(y => y[1].includes(c.dataset.coin))[0], c.dataset.coin);
  const sc = e.target.closest(".k-park.far .k-scroll"); if (sc) { const r = sc.getBoundingClientRect(); k_fly((e.clientX - r.left + sc.scrollLeft) / treeZoom, (e.clientY - r.top + sc.scrollTop) / treeZoom, .95); }
});
// a new screen size draws the tree anew; a phone's address bar that comes and goes does not
// a workout that comes back when the app opens is there only after the tree was drawn
new MutationObserver(() => { if (view === "tree" && document.querySelector(".k-park") && !layerOpen("focus") && k_park.aside !== !!(fo && fo.min)) renderTree(); }).observe($("focus-host"), { childList: true });
let k_size = 0; addEventListener("resize", () => { clearTimeout(k_size); k_size = setTimeout(() => { if (view === "tree" && document.querySelector(".k-park") && (innerWidth !== k_park.cw || Math.abs(innerHeight - k_park.ch) > 100)) { liveEnd(); k_park.seen = false; k_park.at = null; renderTree(); } }, 160); });

function renderTree() {
  liveEnd();
  if (treeMode !== "list") return keepScroll(k_wood);
  const X = totals(), all = ladders();
  keepScroll(() => { $("lanes").innerHTML = `<div class="k-tree"><header class="k-top"><div class="k-toprow"><h1 class="out">Skills</h1><button type="button" class="btn alt" data-mode="tree">${k_TREE}<span>Show the tree</span></button></div>
      ${barHtml(X.mastered / X.steps, `${X.mastered} of ${X.steps} steps mastered`, "k-total")}
      <button type="button" class="btn${isNew() ? "" : " alt"}" data-w="a-start">${icon("target")}${isNew() ? "Find my level" : "Find my level again"}</button></header>
    ${YARD.map(([g, ids]) => { const list = ids.map(id => all.find(L => L.id === id)), got = list.reduce((n, L) => n + L.level, 0), of = list.reduce((n, L) => n + L.n, 0);
      return `<section class="k-station g-${g}"><div class="k-sign wood"><i aria-hidden="true"></i><h2>${g}</h2><span>${got} of ${of} mastered</span></div>
        <div class="k-grid">${list.map(k_card).join("")}</div></section>`; }).join("")}</div>`; });
}

// ---- One ladder: a climb from the grass to the stars
function k_stars() {
  // the same sky every time: a small fixed sequence instead of chance
  let n = 7; const next = () => (n = (n * 137 + 29) % 1009) / 1009;
  const dots = Array.from({ length: 70 }, (_, k) => { const x = r1(next() * 390), y = r1(next() * next() * 300 + next() * 160), o = r1(Math.max(.2, 1 - y / 470));
    return `<circle cx="${x}" cy="${y}" r="${k % 9 === 0 ? 2.2 : k % 3 === 0 ? 1.5 : 1}" opacity="${o}"/>`; }).join("");
  const spark = [[214, 150, 9], [356, 236, 7], [24, 214, 6], [268, 92, 5], [318, 392, 5]].map(([x, y, r]) => `<path d="M${x} ${y - r} Q${x + 1} ${y - 1} ${x + r} ${y} Q${x + 1} ${y + 1} ${x} ${y + r} Q${x - 1} ${y + 1} ${x - r} ${y} Q${x - 1} ${y - 1} ${x} ${y - r}Z"/>`).join("");
  return `<svg class="k-stars" viewBox="0 0 390 480" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="#FFF6D6">${dots}${spark}</g></svg>`;
}
function k_cloudSvg() { return `<svg viewBox="0 0 120 54" aria-hidden="true"><path d="M16 52C7 52 2 46 2 39c0-8 7-13 15-12C17 16 26 9 36 11 40 4 48 1 57 2c12 1 20 9 21 19 4-3 9-4 14-3 8 2 13 8 13 15 7 0 13 4 13 10s-5 9-12 9Z"/></svg>`; }
function k_clouds(height) {
  const spots = [[72, .9], [-4, .55], [58, 1.25], [80, .6], [30, .8]];
  let s = "";
  for (let y = 250, k = 0; y < height - 520; y += 250, k++) { const [x, z] = spots[k % spots.length]; s += `<i class="k-cloud" style="left:${x}%;bottom:${y}px;width:${Math.round(120 * z)}px">${k_cloudSvg()}</i>`; }
  return s;
}
function k_ground() {
  const tuft = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-6 0 l-4 -10 M-1 0 l0 -14 M4 0 l6 -9"/>`;
  return `<svg class="k-ground" viewBox="0 0 390 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M-10 66 Q60 22 140 54 T280 48 T400 44 V190 H-10Z" fill="var(--hill)"/>
    <g transform="translate(330 96)"><rect x="-5" y="-30" width="10" height="34" rx="4" fill="var(--trunk)"/><circle cx="-17" cy="-42" r="20" fill="var(--leaf-2)"/><circle cx="17" cy="-40" r="21" fill="var(--leaf-2)"/><circle cy="-60" r="25" fill="var(--leaf)"/><circle cx="-8" cy="-68" r="10" fill="var(--leaf-hi)"/></g>
    <g transform="translate(236 100)"><circle cx="-12" cy="-6" r="12" fill="var(--leaf-2)"/><circle cx="12" cy="-5" r="11" fill="var(--leaf-2)"/><circle cy="-13" r="15" fill="var(--leaf)"/></g>
    <path d="M-10 92 Q90 78 195 90 T400 86 V190 H-10Z" fill="var(--grass)"/><path d="M-10 146 Q110 128 220 144 T400 138 V190 H-10Z" fill="var(--grass-2)"/>
    <g fill="none" stroke="var(--grass-hi)" stroke-width="3" stroke-linecap="round">${tuft(20, 112)}${tuft(188, 122, .9)}${tuft(262, 134)}${tuft(362, 118, .8)}${tuft(120, 150, .8)}${tuft(312, 162)}</g>
    ${[[214, 106], [288, 108], [56, 138], [372, 154]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="4" fill="#fff"/><circle r="1.7" fill="#FFC52E"/></g>`).join("")}</svg>`;
}
function k_step(s, L) {
  const cur = s.status === "cur", done = s.status === "done", signs = L.unlocks.filter(u => u.i === s.i);
  return `<li class="k-step k-${s.status}${signs.length ? " k-branch" : ""}" style="--signs:${signs.length}">
    <button type="button" class="node ${s.status}" data-t="${s.tid}" data-i="${s.i}"${cur ? ` aria-current="step"` : ""}>
      <span class="k-rung wood"><i>${s.n}<span class="sr">.</span></i></span>
      <span class="k-seat${done ? "" : cur ? "" : " k-grey"}">${moveTile(s.tid, s.i, cur ? 116 : 84, cur)}${done ? `<em class="k-tick">${icon("check")}</em>` : ""}</span>
      ${cur ? `<span class="k-here"><span class="k-you">You are here</span><b>${esc(s.name)}</b>${barHtml(s.pct / 100, `${s.pct}%`)}<span class="k-goal">${s.goal}</span></span>`
        : `<span class="k-text"><b class="out">${esc(s.name)}</b><span class="k-pills"><span>${s.goal}</span><span>${done ? "Mastered" : s.tier}</span></span></span>`}
    </button>
    ${signs.length ? `<span class="k-signs">${signs.map(u => `<button type="button" class="k-arrow" data-ladder="${u.tid}" aria-label="Unlocks ${esc(u.name)}"><span>${esc(u.name)}</span></button>`).join("")}</span>` : ""}</li>`;
}
function renderLadder() {
  const host = $("ladder-host"); if (!ladderId) { host.innerHTML = ""; return; }
  const L = ladder(ladderId), cur = stepInfo(L.id, L.cur), first = opening("ladder-host", ladderId);
  const steps = T[L.id].steps.map((_, i) => stepInfo(L.id, i)).reverse();
  keepScroll(() => { host.innerHTML = `<div class="ladder k-ladder g-${L.group}${first ? " k-in" : ""}${L.locked ? " k-locked" : ""}${L.complete ? " k-complete" : ""}" role="dialog" aria-label="${esc(L.name)} ladder" data-keep="ladder" data-key="${L.id}">
    <div class="k-head"><div class="topbar"><button type="button" class="ib" data-ladder-close aria-label="Back">${icon("back")}</button><h1 class="t wood">${esc(L.name)}</h1><p class="k-count num">${L.complete ? "Complete" : `${L.level} of ${L.n}<span class="sr"> steps mastered</span>`}</p></div>
      ${L.locked ? `<div class="k-lockcard card"><i class="k-disc">${icon("lock")}</i><p>Best started after <b>${esc(L.locked.step)}</b> on the ${esc(L.locked.ladder)} ladder.</p><button type="button" class="btn alt" data-ladder="${L.locked.tid}">Go there</button></div>` : ""}</div>
    <div class="k-world">${k_stars()}<i class="k-moon" aria-hidden="true"></i>${k_clouds(L.n * 128 + 500)}${k_ground()}
      <div class="k-col"><div class="k-climb">
        <svg class="k-flag" viewBox="0 0 90 96" aria-hidden="true"><rect x="3" y="6" width="7" height="90" rx="3" fill="var(--steel)" stroke="var(--steel-lip)" stroke-width="2"/><circle cx="6.500" cy="6" r="5.500" fill="var(--gold)" stroke="var(--gold-lip)" stroke-width="2"/>
          <path class="k-cloth" d="M10 12 Q30 4 48 12 T84 12 L72 33 L84 54 Q66 62 48 54 T10 54Z"/><path class="k-flagstar" d="M42 19 l4.200 8.800 9.600 1.200-7 6.700 1.800 9.500-8.600-4.700-8.600 4.700 1.800-9.500-7-6.700 9.600-1.200z"/></svg>
        ${L.complete ? `<span class="k-summit">${repSvg("flex")}</span>` : ""}
        <ol reversed>${steps.map(s => k_step(s, L)).join("")}</ol>
        <svg class="k-feet" viewBox="0 0 186 26" aria-hidden="true"><g fill="none" stroke="var(--grass-hi)" stroke-width="3" stroke-linecap="round"><path d="M36 22 l-7 -12 M40 22 l-1 -17 M45 22 l6 -13 M50 22 l8 -7"/><path d="M140 22 l-8 -7 M144 22 l-4 -13 M149 22 l1 -17 M153 22 l8 -12"/></g></svg>
      </div></div></div>
    ${L.complete ? "" : `<div class="k-tray"><button type="button" class="btn" data-focus="${cur.tid}:${cur.i}">${icon("play")}<span>Start ${esc(cur.name)}</span></button></div>`}</div>`; });
  if (!first) return;
  // open with your rung in the middle of the screen; a finished ladder opens at its flag
  const box = host.firstElementChild, li = box.querySelector(".k-step.k-cur");
  let y = 0; for (let e = li; e && e !== box; e = e.offsetParent) y += e.offsetTop;
  box.scrollTop = li && !L.complete ? y + li.offsetHeight / 2 - box.clientHeight / 2 : 0;
}

// ---- One step: the card that comes up
function k_history(H, target, unit) {
  const max = Math.max(target, ...H.map(h => h.top)) * 1.12;
  return `<section class="k-sec"><h3>Best set each time</h3><div class="k-hist" style="--t:${target / max}">
      <div class="k-plot"><i class="k-target" aria-hidden="true"></i>${H.map(h => `<span class="${h.top >= target ? "k-hit" : ""}" style="--v:${h.top / max}"><b class="num">${h.top}</b></span>`).join("")}</div></div>
    <p class="sub">The dashed line is the target, ${target}${unit}.</p></section>`;
}
function renderPanel() {
  const host = $("panel-host"); if (!sel) { host.innerHTML = ""; return; }
  const s = stepInfo(sel.t, sel.i), H = s.history, u = s.timed ? "s" : "", key = `${s.tid}:${s.i}`, first = opening("panel-host", key);
  const state = s.status === "done" ? "Mastered" : s.status === "cur" ? "You are here" : "Coming up";
  keepScroll(() => { host.innerHTML = `<div class="scrim${first ? " in" : ""}" data-act="close" data-key="${key}"></div><section class="panel sheet k-panel g-${s.group}${first ? " in" : ""}" role="dialog" aria-label="${esc(s.name)}" data-keep="panel">
    <div class="k-x"><button type="button" class="ib" data-act="close" aria-label="Close">${icon("close")}</button></div>
    <div class="k-big">${figStep(s.tid, s.i)}</div>
    <h2>${esc(s.name)}</h2>
    <p class="k-tags"><span class="tag">Step ${s.n} of ${s.of}</span><span class="tag">Level ${s.level}, ${s.tier}</span><span class="tag k-state-${s.status}">${s.status === "done" ? icon("check") : ""}${state}</span></p>
    ${s.locked ? `<p class="well k-warn">${icon("lock")}<span>Best started after ${esc(s.locked.step)} on the ${esc(s.locked.ladder)} ladder.</span></p>` : ""}
    <ul class="k-slots" aria-label="Your best sets">${Array.from({ length: s.sets }, (_, k) => { const v = s.best ? s.best[k] || 0 : 0;
      return `<li class="${v >= s.target ? "k-hit" : ""}" style="--v:${Math.min(1, v / s.target)}"><i aria-hidden="true"></i><span class="sr">Set ${k + 1}: </span><b class="out num">${v}</b><span class="out">of ${s.target}${u}</span></li>`; }).join("")}</ul>
    <p class="k-msg"><b>${s.pct}% there.</b> ${s.status === "done" ? "" : esc(s.msg)}</p>
    <p class="k-master">To master it: ${s.goalHtml}</p>
    <div class="stack k-actions"><button type="button" class="btn" data-focus="${s.tid}:${s.i}">${icon("play")}Start</button>
      ${s.status === "cur" ? `<button type="button" class="btn alt" data-act="master">${icon("check")}<span>${s.ready ? "Mark as mastered" : "I've mastered it already"}, +${s.xpMaster} XP</span></button>` : `<button type="button" class="btn alt" data-act="jump">${s.status === "done" ? "Go back to this step" : "I can already do the steps before this"}</button>`}</div>
    <p class="sub k-xp">${s.xpGot} of ${s.xpWorth} XP from this step</p>
    <section class="k-sec"><h3>How to do it</h3><ol class="k-cues">${s.cues.map(c => `<li><span>${esc(c)}</span></li>`).join("")}</ol>
      <a class="btn alt" href="${s.video}" target="_blank" rel="noopener">${icon("video")}Watch how on YouTube</a>
      <p class="sub k-eta">${icon("clock")}<span>Usually takes ${s.eta}${s.etaFromHere ? `, about ${s.etaFromHere} from your current step` : ""}, training 3 times a week.</span></p></section>
    ${H.length > 1 ? k_history(H, s.target, u) : ""}
    <details class="byhand well"${hasDraft(s.tid, s.i) ? " open" : ""}><summary>${icon("log")}<span>Log a session by hand</span>${icon("down")}</summary><form data-form="panel" data-t="${s.tid}" data-i="${s.i}">${setInputs(s.tid, s.i, "p")}<button class="btn alt" type="submit">Log sets</button></form></details>
    <button type="button" class="btn alt k-whole" data-ladder="${s.tid}">${icon("skills")}<span>See the whole ${esc(s.ladder)} ladder</span></button></section>`; });
  if (first) host.querySelector(".panel").scrollTop = 0;
  restoreDrafts();
}
