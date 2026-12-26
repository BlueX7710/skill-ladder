// ---- Kit A, The Yard: the athlete is Rep himself, and the app is an outdoor calisthenics yard
// Rep doing the move: gold limbs, a vest in the group's colour, dark shorts, white trainers, the red sweatband
function figStep(tid, i, cls = "fig", anim = true) {
  const p = pose(tid, i, anim, { headR: 10, headAt: 12, pad: 8 }); if (!p) return "";
  const O = "var(--rep-line)", skin = "var(--rep)", far = "var(--rep-far)", mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const two = (get, w, c) => limb(p, get, `stroke="${O}" stroke-width="${w + 3}"`) + limb(p, get, `stroke="${c}" stroke-width="${w}"`);
  const shoe = get => dot(p, get, 4.1, `fill="var(--rep-shoe)" stroke="${O}" stroke-width="1.6"`), fist = (get, c) => dot(p, get, 3.7, `fill="${c}" stroke="${O}" stroke-width="1.5"`);
  const f0 = p.frames[0];
  let s = "";
  if (f0.A2) s += two(j => [j.S, ...j.A2], 5.4, far) + fist(j => j.A2[1], far);
  if (f0.L2) s += two(j => [j.P, ...j.L2], 6, far) + limb(p, j => [j.P, mix(j.P, j.L2[0], .62)], `stroke="var(--rep-shorts-far)" stroke-width="8.4"`) + shoe(j => j.L2[1]);
  s += two(j => [j.P, ...j.L1], 6.4, skin) + shoe(j => j.L1[1]);
  s += limb(p, j => [j.P, mix(j.P, j.L1[0], .62)], `stroke="${O}" stroke-width="11.6"`) + limb(p, j => [j.P, j.S], `stroke="${O}" stroke-width="14"`)
    + limb(p, j => [j.P, mix(j.P, j.L1[0], .62)], `stroke="var(--rep-shorts)" stroke-width="8.8"`) + limb(p, j => [j.P, j.S], `stroke="var(--g)" stroke-width="11"`) + limb(p, j => [j.P, mix(j.P, j.S, .12)], `stroke="var(--rep-shorts)" stroke-width="11"`);
  const d = p.look * 2.4;
  s += onHead(p, `<path d="M${-p.look * 8} -4 l${-p.look * 7} -2.4 l${p.look * 1.6} 5.6 z" fill="var(--rep-band)" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle r="10" fill="${skin}" stroke="${O}" stroke-width="1.7"/><path d="M-9.5 -4.1 Q0 -7 9.5 -4.1 L9.9 -.5 Q0 -3.4 -9.9 -.5 Z" fill="var(--rep-band)"/>
    <circle cx="${d - 3.3}" cy="1.8" r="1.75" fill="${O}"/><circle cx="${d + 3.3}" cy="1.8" r="1.75" fill="${O}"/><path d="M${d - 2.6} 5.2 q2.6 2.5 5.2 0" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`);
  s += two(j => [j.S, ...j.A1], 5.8, skin) + fist(j => j.A1[1], skin);
  let props = p.floor ? `<line x1="${r1(p.floor[0])}" y1="94" x2="${r1(p.floor[1])}" y2="94" stroke="var(--fig-floor)" stroke-width="4"/>` : "";
  p.props.forEach(q => { props += q.line ? `<line x1="${q.line[0]}" y1="${q.line[1]}" x2="${q.line[2]}" y2="${q.line[3]}" stroke="var(--steel-lip)" stroke-width="${q.w + 2.4}"/><line x1="${q.line[0]}" y1="${q.line[1]}" x2="${q.line[2]}" y2="${q.line[3]}" stroke="var(--steel)" stroke-width="${q.w}"/>`
    : `<rect x="${q.rect[0]}" y="${q.rect[1]}" width="${q.rect[2]}" height="${q.rect[3]}" rx="2.5" fill="var(--wood)" stroke="var(--wood-lip)" stroke-width="2"/>`; });
  // bars go behind Rep except the one he hangs from, which his fists close over
  return `<svg class="${cls}" viewBox="${p.box.join(" ")}" aria-hidden="true"><g stroke-linecap="round">${props}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`;
}


// The yard: sky, sun or moon, city, trees, the rig and the grass. Day or night follows the theme through CSS variables.
// yard({ rig: true, ground: 46, cls: "" }): ground = height of the grass in the 390 × 300 picture. It fills its box and is cut at the top, never at the ground.
function yard(o = {}) {
  const { rig = true, ground = 46, cls = "" } = o, G = 300 - ground;
  const win = (x, y, w, h) => Array.from({ length: Math.floor(h / 13) }, (_, r) => Array.from({ length: Math.floor(w / 11) }, (_, c) => (r * 7 + c * 5 + x) % 4 ? `<rect x="${x + 4 + c * 11}" y="${y + 6 + r * 13}" width="5" height="7" rx="1"/>` : "").join("")).join("");
  const B = [[-6, 92, 44], [34, 66, 34], [66, 112, 30], [250, 84, 36], [288, 122, 34], [326, 70, 40], [362, 98, 40]];
  const tree = (x, s) => `<g transform="translate(${x} ${G}) scale(${s})"><rect x="-4" y="-26" width="8" height="28" rx="3" fill="var(--trunk)"/><circle cx="-13" cy="-36" r="16" fill="var(--leaf-2)"/><circle cx="13" cy="-34" r="17" fill="var(--leaf-2)"/><circle cx="0" cy="-49" r="20" fill="var(--leaf)"/><circle cx="-6" cy="-55" r="8" fill="var(--leaf-hi)"/></g>`;
  const post = x => `<rect x="${x - 4}" y="${G - 128}" width="8" height="134" rx="3" fill="var(--steel)" stroke="var(--steel-lip)" stroke-width="2"/>`;
  return `<svg class="yard ${cls}" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g class="y-day"><circle cx="318" cy="66" r="44" fill="#FFF3B0" opacity=".45"/><circle cx="318" cy="66" r="29" fill="#FFE264"/></g>
    <g class="y-night"><circle cx="318" cy="66" r="25" fill="#FFF6D6"/><circle cx="308" cy="59" r="23" fill="var(--sky-1)"/>${[[40, 40], [92, 74], [140, 30], [196, 62], [236, 28], [268, 96], [360, 120], [24, 104], [170, 104]].map(([x, y], k) => `<circle class="star" style="animation-delay:${k * .4}s" cx="${x}" cy="${y}" r="${k % 3 ? 1.5 : 2.2}" fill="#fff"/>`).join("")}</g>
    <g class="cloud c1" fill="var(--cloud)"><circle cx="70" cy="74" r="15"/><circle cx="90" cy="66" r="20"/><circle cx="112" cy="75" r="14"/><rect x="58" y="74" width="66" height="15" rx="7.500"/></g>
    <g class="cloud c2" fill="var(--cloud)"><circle cx="214" cy="112" r="10"/><circle cx="229" cy="106" r="14"/><circle cx="244" cy="113" r="9"/><rect x="206" y="112" width="47" height="10" rx="5"/></g>
    <g fill="var(--city)">${B.map(([x, h, w]) => `<rect x="${x}" y="${G - h}" width="${w}" height="${h + 4}" rx="3"/>`).join("")}</g><g fill="var(--window)">${B.map(([x, h, w]) => win(x, G - h, w, h - 24)).join("")}</g>
    <path d="M-10 ${G + 4} V${G - 24} Q50 ${G - 48} 110 ${G - 26} T230 ${G - 28} T340 ${G - 30} T400 ${G - 26} V${G + 4} Z" fill="var(--hill)"/>
    ${tree(26, .95)}${tree(366, 1.1)}${tree(332, .7)}
    ${rig ? `<g>${post(118)}${post(216)}${post(286)}<rect x="110" y="${G - 130}" width="184" height="7" rx="3.500" fill="var(--steel)" stroke="var(--steel-lip)" stroke-width="2"/>
      <g stroke="var(--rope)" stroke-width="2.500"><line x1="238" y1="${G - 124}" x2="238" y2="${G - 74}"/><line x1="264" y1="${G - 124}" x2="264" y2="${G - 74}"/></g><circle cx="238" cy="${G - 65}" r="8.500" fill="none" stroke="var(--wood)" stroke-width="4"/><circle cx="264" cy="${G - 65}" r="8.500" fill="none" stroke="var(--wood)" stroke-width="4"/></g>` : ""}
    <path d="M-10 ${G} Q90 ${G - 9} 195 ${G - 2} T400 ${G - 3} V310 H-10 Z" fill="var(--grass)"/><path d="M-10 ${G + 20} Q110 ${G + 9} 210 ${G + 18} T400 ${G + 14} V310 H-10 Z" fill="var(--grass-2)"/>
    <g stroke="var(--grass-hi)" stroke-width="2.500" stroke-linecap="round">${[14, 62, 150, 188, 252, 300, 344, 378].map((x, k) => `<path d="M${x} ${G + 9 + k % 3 * 3} l-3 -7 M${x + 2} ${G + 9 + k % 3 * 3} l0 -9 M${x + 4} ${G + 9 + k % 3 * 3} l4 -6" fill="none"/>`).join("")}</g></svg>`;
}

// the 24 ladders in the order they stand in the yard, by muscle group; a ladder that needs another one stands right after it
const YARD = [["Push", ["push", "pl", "hspu", "dip"]], ["Pull", ["pull", "mu", "fl", "bl", "bars"]], ["Balance", ["hs", "elbow", "head", "tumble"]], ["Core", ["lsit", "plank", "back", "df", "flag"]], ["Legs", ["legs", "nordic", "jump"]], ["Mobility", ["pike", "bridge", "shoulder"]]];

// a thick game-style progress bar: barHtml(0.63, "63%") ; the label is optional
const barHtml = (pct, label = "", cls = "") => `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(1, pct)) * 100}%"></i>${label ? `<b>${label}</b>` : ""}</span>`;
// a round tile with Rep doing the move; still by default so lists stay light
const moveTile = (tid, i, size = 64, anim = false) => `<span class="tile g-${T[tid].group}" style="--s:${size}px">${figStep(tid, i, "fig", anim)}</span>`;

// the bottom bar: icon and word
{ const L = { today: "Today", tree: "Skills", plan: "Plan", log: "Log" }; document.querySelectorAll(".tabs .tab").forEach(b => { b.innerHTML = `${icon(b.dataset.view === "tree" ? "skills" : b.dataset.view)}<span>${L[b.dataset.view]}</span>`; }); }
