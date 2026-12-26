// The whole check of one design, in parts that run side by side.
//   node tools/check.mjs a                 build strictly, press every control, visit all 51 screens in light and dark, compare controls with the reference, compare logic with the live app
//   node tools/check.mjs a --part main     only what that part draws, from a/out/main.html (main | skills | session | pages)
//   node tools/check.mjs a --only 05,07    just these screens (by number), light and dark
//   node tools/check.mjs a --light | --dark   one theme;  --no-taps | --no-tour   leave that out;  --shots <dir>   where the pictures go (default shots/<design>);  --sharp   sharper pictures;  --times   the slowest steps
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync, statSync, rmSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, ".."), argv = process.argv.slice(2);
const val = f => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; }, has = f => argv.includes(f);
const id = argv[0], part = val("--part"), only = val("--only"), ref = id === "reference";
// fewer browsers at once while the computer is busy with something else (shot.mjs also caps them for the whole computer, and runs them at low priority)
const load = async () => { const sum = () => cpus().reduce((a, c) => { const t = Object.values(c.times).reduce((x, y) => x + y, 0); return [a[0] + t - c.times.idle, a[1] + t]; }, [0, 0]), a = sum(); await new Promise(r => setTimeout(r, 500)); const b = sum(); return (b[0] - a[0]) / (b[1] - a[1]); };
const busy = await load(), LIMIT = +val("--jobs") || Math.max(2, Math.min(busy > .55 ? 3 : 6, Math.floor(cpus().length / 2)));
// the day the reference was recorded on, a Friday: on another weekday the example plan has another workout, and the controls would differ for no reason
const DAY = ["--day", "2026-12-25T10:00:00"];
const t0 = Date.now(), tmp = mkdtempSync(join(tmpdir(), "slchk-")), out = join(root, val("--shots") || join("shots", part ? `${id}-${part}` : id));
const node = args => new Promise(ok => { const p = spawn(process.execPath, args, { cwd: root }); let o = ""; p.stdout.on("data", d => o += d); p.stderr.on("data", d => o += d); p.on("close", code => ok({ code, out: o })); });
let fails = 0; const bad = m => { fails++; console.log("  ✗ " + m); };

// 1. build
const b = await node([join(here, "build.mjs"), id, ...(part ? ["--part", part] : ref || only ? [] : ["--strict"])]);
console.log(b.out.trim().split("\n").map(l => l.replace(/C:.*redesign\//, "")).join("\n")); if (b.code) { fails++; if (/SYNTAX|joined/.test(b.out)) process.exit(1); }
const page = join(root, id, part ? join("out", part + ".html") : "index.html");

// 2. the work, cut into parts
const tour = JSON.parse(readFileSync(join(here, "tour.json"), "utf8")), taps = JSON.parse(readFileSync(join(here, "taps.json"), "utf8"));
const MINE = { main: { tour: [1, 3], extra: [41, 42, 46, 47, 48, 49, 51], taps: [1, 5] }, skills: { tour: [4, 9], extra: [45, 50], taps: [1] }, session: { tour: [10, 25], extra: [38, 39, 40], taps: [2, 3, 4] }, pages: { tour: [26, 37], extra: [43, 44], taps: [6, 7] } }[part];
const num = s => +s.name.slice(0, 2), want = only ? new Set(only.split(",").map(Number)) : null;
const groups = (list, keep) => Object.values(list.reduce((o, s) => { (o[s.part] ||= []).push(s); return o; }, {})).map(g => g.map(s => keep(s) ? s : { ...s, noshot: true, wait: Math.min(s.wait ?? 300, 120), skipped: true })).map(g => { while (g.length && g[g.length - 1].skipped) g.pop(); return g; }).filter(g => g.length);
const keepTour = s => want ? want.has(num(s)) : !MINE || (num(s) >= MINE.tour[0] && num(s) <= MINE.tour[1]) || MINE.extra.includes(num(s));
const jobs = [];
const add = (label, steps, flags, kind, scheme) => { const f = join(tmp, `${jobs.length}.json`); writeFileSync(f, JSON.stringify(steps)); jobs.push({ label, kind, scheme, steps, args: [join(here, "shot.mjs"), page, !scheme ? join(tmp, "x") : scheme === "both" ? out : join(out, scheme), f, ...flags, ...DAY] }); };
const theme = has("--light") ? "light" : has("--dark") ? "dark" : "both";
if (!has("--no-tour")) for (const g of groups(tour, keepTour)) add(`screens ${g[0].name}`, g, ["--scheme", theme, "--audit", "--hooks", "--scale", has("--sharp") ? "2" : "1"], "tour", theme);
if (!has("--no-taps") && !only) for (const g of groups(taps, s => !MINE || MINE.taps.includes(s.part))) if (!g.every(s => s.skipped)) add(`taps from "${g[0].name}"`, g, ["--scale", "1"], "taps");
if (!part && !only && !ref && existsSync(join(here, "parity.mjs"))) jobs.push({ label: "logic", kind: "parity", args: [join(here, "parity.mjs"), page] });      // only as long as there is a first design to compare the logic with
if (!has("--no-tour")) for (const s of ["light", "dark"]) mkdirSync(join(out, s), { recursive: true });

// 3. run them, a few at a time; when the browser, the network or the sound card let us down, not the page, a part gets one more try
const results = [], retried = []; let next = 0; const cost = j => j.kind === "parity" ? 14 : j.steps.length * (j.kind === "tour" ? 1.4 : .5); jobs.sort((a, b) => cost(b) - cost(a));      // longest first
await Promise.all(Array.from({ length: LIMIT }, async () => { while (next < jobs.length) { const j = jobs[next++]; let r = await node(j.args); if (r.code === 3 || /net::ERR_|AudioContext encountered an error from the audio device/.test(r.out)) { retried.push(j.label); r = await node(j.args); } results.push({ ...j, ...r }); } }));

// 4. report
const hooks = {}, audit = {}; let nTour = 0, nTaps = 0, nShots = 0;
for (const r of results) {
  if (r.kind === "parity") { if (r.code) bad(r.out.trim()); else console.log("  " + r.out.trim().replace(/C:.*redesign[\\/]/, "")); continue; }
  let J; try { J = JSON.parse(r.out); } catch { bad(`${r.label}: no report. ${r.out.slice(0, 300)}`); continue; }
  J.errors.forEach(e => bad(`page error during ${r.label}: ${e}`)); if (J.failed) bad(`${r.label}: ${J.failed}`);
  J.steps.forEach((s, k) => { if (s.failed) bad(`${r.kind === "taps" ? "tap" : "screen"} "${s.name}": ${s.failed}`);
    if (r.steps[k].skipped) return; if (r.kind === "taps") { nTaps++; return; } nTour++;
    if (s.hooks) hooks[s.name] = [...new Set([...(hooks[s.name] || []), ...s.hooks])];
    if (s.audit) { nShots += r.scheme === "both" ? 2 : 1; for (const [t, A] of r.scheme === "both" ? Object.entries(s.audit) : [[r.scheme, s.audit]]) for (const [k2, v] of Object.entries(A)) if (Array.isArray(v) ? v.length : v > 0) for (const x of [].concat(v)) ((audit[k2] ||= {})[x] ||= new Set()).add(`${s.name.slice(0, 2)}${t[0]}`); } });
}
// controls: what the reference offers on a screen, the design must offer too. One that moved to another screen is a note; one that is nowhere is a failure.
const rf = join(here, "hooks-reference.json");
if (ref && !only && !part) { writeFileSync(rf, JSON.stringify(hooks, null, 0)); console.log(`  saved the reference's controls for ${Object.keys(hooks).length} screens`); }
else if (existsSync(rf) && Object.keys(hooks).length) {
  const R = JSON.parse(readFileSync(rf, "utf8")), all = new Set(Object.values(hooks).flat()), LIVE = n => +n.slice(0, 2) >= 10 && +n.slice(0, 2) <= 25, moved = {};
  for (const [n, h] of Object.entries(hooks)) for (const x of R[n] || []) if (!h.includes(x)) { if (!all.has(x) || LIVE(n)) bad(`${n}: control missing: ${x}`); else (moved[x] ||= []).push(n.slice(0, 2)); }
  const m = Object.entries(moved); if (m.length) console.log(`  note: on another screen than in the reference: ${m.slice(0, 14).map(([x, ns]) => `${x} (${ns.join(",")})`).join("; ")}${m.length > 14 ? ` and ${m.length - 14} more` : ""}`);
}
const NAMES = { sidewaysScroll: "sideways scroll (px)", pastEdge: "past the screen edge", smallTargets: "tap target under 44px", tinyText: "text under 12px", cutText: "cut-off text", lowContrast: "low contrast", unnamedButtons: "button without a name" };
for (const [k, m] of Object.entries(audit)) { const e = Object.entries(m); if (!ref && k !== "pastEdge") fails += e.length; console.log(`  ${ref || k === "pastEdge" ? "layout" : "✗ layout"}, ${NAMES[k]}: ${e.length}`); e.slice(0, 14).forEach(([x, on]) => console.log(`     ${x}  [${[...on].slice(0, 6).join(" ")}]`)); if (e.length > 14) console.log(`     and ${e.length - 14} more`); }
if (retried.length) console.log(`  note: the browser stalled and was started again for: ${retried.join(", ")}`);
if (has("--times")) { const T = results.flatMap(r => { try { return JSON.parse(r.out).steps.map(s => [s.ms, `${r.kind} ${s.name}`]); } catch { return []; } }).sort((a, b) => b[0] - a[0]); console.log(`  busy ${Math.round(busy * 100)}%, ${LIMIT} at once. Slowest: ${T.slice(0, 12).map(([ms, n]) => `${n} ${(ms / 1000).toFixed(1)}s`).join(", ")}. All steps: ${Math.round(T.reduce((a, t) => a + t[0], 0) / 1000)} s`); }
rmSync(tmp, { recursive: true, force: true });
console.log(`${fails ? `NOT YET: ${fails} problem${fails === 1 ? "" : "s"}` : "ALL GOOD"}. ${nTour} screens (${nShots} pictures), ${nTaps} taps, ${Math.round((Date.now() - t0) / 1000)} s.${nTour ? ` Pictures: ${out.replaceAll("\\", "/")}/{light,dark}` : ""}`);
process.exit(fails ? 1 : 0);
