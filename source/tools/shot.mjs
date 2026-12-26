// Screenshot and check a page in a clean headless Chrome.
//   node tools/shot.mjs <page.html|url> <out-dir> [steps.json] [--w 390] [--h 844] [--scheme dark|light|both] [--scale 2] [--reduced] [--desktop] [--audit] [--hooks] [--quiet] [--day 2026-12-25T10:00:00]
// --day: what day and time the page believes it is when it opens. The example progress is laid out around today, so another weekday shows another workout.
// --scheme both takes every picture twice in one visit, into <out-dir>/light and <out-dir>/dark.
// steps.json: [{ "name":"home", "js":"optional code, may await", "tap":"css selector, or a list of them", "expect":"js expression that must be true", "wait":300, "now":false, "full":false, "noshot":false }]
// A step runs its js first when it has "first":"js", otherwise the tap first. "tap" presses the first VISIBLE match, like a finger would, and fails if something covers it.
// Without steps it takes one screenshot called "page". Prints a JSON report: errors, step results and (with --audit) layout problems. --quiet prints only what failed.
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, rmdirSync, statSync } from "node:fs";
import { tmpdir, setPriority, constants } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

try { setPriority(constants.priority.PRIORITY_BELOW_NORMAL); } catch {}      // whatever the person is doing on this computer comes first; the browser inherits this
const argv = process.argv.slice(2), flags = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith("--")) { pos.push(argv[i]); continue; }
  const k = argv[i].slice(2);
  flags[k] = ["w", "h", "scheme", "scale", "day"].includes(k) ? argv[++i] : true;
}
const [page, outDir, stepsFile] = pos;
if (!page || !outDir) { console.error("usage: node shot.mjs <page> <out-dir> [steps.json] [--w 390 --h 844 --scheme dark --reduced --desktop --audit]"); process.exit(2); }
const W = +(flags.w || 390), H = +(flags.h || 844), scale = +(flags.scale || (flags.desktop ? 1 : 2));
const url = /^https?:/.test(page) ? page : (() => { const [p, ...rest] = page.split(/(?=[?#])/); return pathToFileURL(resolve(p)).href + rest.join(""); })();
const steps = stepsFile ? JSON.parse(readFileSync(stepsFile, "utf8")) : [{ name: "page" }];
mkdirSync(outDir, { recursive: true });

const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
// at most 6 of these browsers on the whole computer, however many checks run at once: take a numbered slot, or wait for one
const SLOTS = join(tmpdir(), "slshot-slots"); mkdirSync(SLOTS, { recursive: true }); let slot = null;
for (let tries = 0; !slot; tries++) {
  for (let k = 0; k < 6 && !slot; k++) { const d = join(SLOTS, String(k)); try { mkdirSync(d); slot = d; } catch { try { if (Date.now() - statSync(d).mtimeMs > 460000) rmdirSync(d); } catch {} } }
  if (!slot) { if (tries > 2400) { console.error("no free browser slot, try again"); process.exit(3); } await new Promise(r => setTimeout(r, 200)); }
}
process.on("exit", () => { try { rmdirSync(slot); } catch {} }); process.on("SIGTERM", () => process.exit(3));
const prof = mkdtempSync(join(tmpdir(), "slshot-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${prof}`, "--no-first-run", "--disable-extensions",
  "--hide-scrollbars", "--mute-audio", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
class Stall extends Error {}      // the browser, not the page, let us down: exit code 3, worth one more try
const hardStop = setTimeout(() => { console.error("gave up after 400 s"); chrome.kill(); process.exit(3); }, 400000);      // a computer that is busy with a game needs its time

const report = { page: url, size: `${W}x${H}`, errors: [], steps: [] };
let code = 0;
try {
  const pf = join(prof, "DevToolsActivePort");
  for (let i = 0; i < 450 && !existsSync(pf); i++) await sleep(100);
  if (!existsSync(pf)) throw new Stall("the browser did not start");
  await sleep(100);
  const port = readFileSync(pf, "utf8").split("\n")[0].trim();
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const wait = new Map(), on = {};
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
    else on[d.method]?.(d.params);
  };
  const send = (method, params = {}) => new Promise((ok, no) => { const n = ++id, t = setTimeout(() => { wait.delete(n); no(new Stall(`the browser stopped answering (${method})`)); }, 40000);
    wait.set(n, { ok: v => { clearTimeout(t); ok(v); }, no: e => { clearTimeout(t); no(e); } }); ws.send(JSON.stringify({ id: n, method, params })); });
  on["Runtime.exceptionThrown"] = p => report.errors.push("exception: " + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 400));
  on["Runtime.consoleAPICalled"] = p => { if (p.type === "error") report.errors.push("console: " + p.args.map(a => a.value ?? a.description).join(" ").slice(0, 300)); };
  on["Log.entryAdded"] = p => { if (p.entry.level === "error") report.errors.push("log: " + p.entry.text.slice(0, 200) + " " + (p.entry.url || "")); };
  await Promise.all(["Page", "Runtime", "Log"].map(d => send(d + ".enable")));
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: scale, mobile: !flags.desktop });
  if (!flags.desktop) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  const themes = flags.scheme === "both" ? ["light", "dark"] : [flags.scheme || null];
  const setTheme = t => send("Emulation.setEmulatedMedia", { features: [...(t ? [{ name: "prefers-color-scheme", value: t }] : []), ...(flags.reduced ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [])] });
  if (themes.length > 1) themes.forEach(t => mkdirSync(join(outDir, t), { recursive: true }));
  await setTheme(themes[0]);
  if (flags.day) await send("Page.addScriptToEvaluateOnNewDocument", { source: `{ const D = Date, off = new D(${JSON.stringify(flags.day)}).getTime() - D.now(), now = () => D.now() + off; globalThis.Date = new Proxy(D, { construct: (T, a, N) => a.length ? Reflect.construct(T, a, N) : Reflect.construct(T, [now()], N), apply: () => new D(now()).toString(), get: (T, k) => k === "now" ? now : Reflect.get(T, k) }); }` });
  const loaded = new Promise(r => { on["Page.loadEventFired"] = r; });
  await send("Page.navigate", { url });
  await Promise.race([loaded, sleep(15000)]);
  const run = async js => {
    const r = await send("Runtime.evaluate", { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 400));
    return r.result.value;
  };
  await run("await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))])");
  // the browser throws away every press that comes before the page has painted for the first time
  await run("await Promise.race([new Promise(r => { if (performance.getEntriesByType('paint').length) r(); else new PerformanceObserver(r).observe({ type: 'paint', buffered: true }); }), new Promise(r => setTimeout(r, 6000))])");
  await sleep(300);

  const AUDIT = `
    const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > .05; };
    const onScreen = r => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    const who = e => { const t = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 40); return e.tagName.toLowerCase() + (e.className && e.className.baseVal === undefined ? "." + String(e.className).trim().split(/\\s+/).slice(0, 2).join(".") : "") + (t ? ' "' + t + '"' : ""); };
    const inScroller = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) return true; } return false; };
    const out = { sidewaysScroll: document.documentElement.scrollWidth - innerWidth, pastEdge: [], smallTargets: [], tinyText: [], cutText: [], lowContrast: [], unnamedButtons: [] };
    const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
    const rgba = s => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const bgOf = e => { for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== "none") return null; const c = rgba(s.backgroundColor); if (c[3] > .95) return c; if (c[3] > .05) return null; if (s.position === "fixed" || s.position === "absolute") return null; } return [255, 255, 255, 1]; };
    for (const e of document.querySelectorAll("body *")) {
      if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue;
      if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (!onScreen(r)) continue; const s = getComputedStyle(e);
      if ((r.right > innerWidth + 1 || r.left < -1) && !inScroller(e)) out.pastEdge.push(who(e) + " " + Math.round(r.left) + ".." + Math.round(r.right));
      if (e.matches("button, a[href], input, select, [role=button], [role=tab]")) {
        if (Math.min(r.width, r.height) < 43 && !e.closest(".tree-scroll")) out.smallTargets.push(who(e) + " " + Math.round(r.width) + "x" + Math.round(r.height));
        if (e.matches("button, a[href]") && !(e.getAttribute("aria-label") || e.textContent.trim() || e.title)) out.unnamedButtons.push(who(e));
      }
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (own) {
        const fs = parseFloat(s.fontSize);
        if (fs < 12) out.tinyText.push(who(e) + " " + fs.toFixed(1) + "px");
        if (/(hidden|clip)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1 && !e.closest(".sr")) out.cutText.push(who(e));
        const bg = bgOf(e), fg = rgba(s.color);
        if (bg && fg[3] > .3 && !(parseFloat(s.webkitTextStrokeWidth) >= 2)) { const mix = [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3])), a = lum(mix), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = fs >= 24 || (fs >= 18.6 && +s.fontWeight >= 700);
          if (ratio < (big ? 3 : 4.5)) out.lowContrast.push(who(e) + " " + ratio.toFixed(2)); }
      }
    }
    for (const k of Object.keys(out)) if (Array.isArray(out[k])) { const n = out[k].length; out[k] = [...new Set(out[k])].slice(0, 12); if (n > 12) out[k].push("… " + n + " in all"); }
    return out;`;

  // every control on the screen that is showing, as "attribute=value"; ids that change from run to run are left out
  const HOOKS = `
    const A = ["f","w","lk","g","fuel","act","focus","open","ladder","view","routine","rest","trophy","backup","goal","pdays","pday","pmin","pequip","pdayView","plan","fill","add","rmset","v","d"], B = ["ladderClose","xp","mascot","wreset","hold","stop","reset","logcancel","countLabel"], C = ["logedit","logsave","logbox","del","form"], out = new Set();
    for (const e of document.querySelectorAll("body *")) {
      if (e.closest("[hidden]") || (e.closest("svg") && e.tagName !== "svg")) continue; const D = e.dataset || {};
      for (const k of A) if (k in D && !(["v","d"].includes(k) && !D.f)) out.add(k === "v" || k === "d" ? D.f + ":" + k + "=" + D[k] : k + "=" + (k === "fill" || k === "pdayView" ? "" : D[k]));
      for (const k of B) if (k in D) out.add(k); for (const k of C) if (k in D) out.add(k);
      if (D.live) D.live.split(/ +/).forEach(x => out.add("live=" + x));
      if (e.classList && e.classList.contains("node") && D.t) out.add("node=" + D.t + ":" + D.i);
      if (e.tagName === "A" && e.href) out.add("link=" + new URL(e.href).host); if (e.tagName === "INPUT" && e.id && !/^p-/.test(e.id)) out.add("input=" + e.id); if (e.id === "timer" || e.id === "m-bubble") out.add("#" + e.id);
    }
    return [...out].sort();`;
  for (const st of steps) {
    const res = { name: st.name }, began = Date.now();
    try {
      const doTap = async sel => {
        // like a person, wait until whatever is sliding or popping in has arrived (loops don't count)
        if (!st.now) await run(`await Promise.race([Promise.all(document.getAnimations().filter(a => a.playState === "running" && a.effect?.getComputedTiming().endTime < 1500).map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 900))])`);
        const find = () => run(`const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[inert]"); };
          const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find(seen); if (!e) return null; e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); await new Promise(r => setTimeout(r, 90)); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = document.elementFromPoint(x, y); return [x, y, e === at || e.contains(at), at ? at.tagName.toLowerCase() + "." + String(at.className.baseVal ?? at.className) : "nothing"];`);
        // on a busy computer it may still be on its way: look again for a while, unless something else is in the way
        let box = await find(); for (const t0 = Date.now(); (!box || (!box[2] && box[3] === "nothing")) && Date.now() - t0 < 3000; ) { await sleep(120); box = await find(); }
        if (!box) throw new Error("nothing visible matches " + sel);
        if (!box[2]) throw new Error(`${box[3]} covers ${sel}`);
        const p = { x: box[0], y: box[1], button: "left", clickCount: 1 };
        await send("Input.dispatchMouseEvent", { ...p, type: "mousePressed" });
        await send("Input.dispatchMouseEvent", { ...p, type: "mouseReleased" });
        await sleep(st.gap ?? 60);
      };
      const doJs = async () => { if (!st.js) return; const v = await run(st.js); if (v !== undefined && v !== null) res.result = v; };
      if (st.first === "js") await doJs();
      for (const sel of st.tap ? [].concat(st.tap) : []) await doTap(sel);
      if (st.first !== "js") await doJs();
      await sleep(st.wait ?? 450);
      if (st.expect) { const v = await run(`return (${st.expect})`); if (!v) throw new Error("expected " + st.expect); }
      for (const t of themes) {
        if (themes.length > 1) { if (st.noshot) break; await setTheme(t); await sleep(t === themes[0] ? 30 : 110); }
        if (!st.noshot) {
          const o = { format: "png" };
          if (st.full) { const m = await send("Page.getLayoutMetrics"); o.captureBeyondViewport = true; o.clip = { x: 0, y: 0, width: W, height: Math.min(m.cssContentSize.height, 6000), scale: 1 }; }
          const f = join(outDir, themes.length > 1 ? t : "", st.name + ".png");
          writeFileSync(f, Buffer.from((await send("Page.captureScreenshot", o)).data, "base64"));
          res.file = f;
        }
        if (flags.audit) { const A = await run(AUDIT); if (themes.length > 1) (res.audit ||= {})[t] = A; else res.audit = A; }
      }
      if (themes.length > 1 && !st.noshot) await setTheme(themes[0]);
      if (flags.hooks) res.hooks = await run(HOOKS);
    } catch (e) { if (e instanceof Stall) throw e; res.failed = e.message; code = 1; }
    res.ms = Date.now() - began; report.steps.push(res);
  }
  await send("Browser.close").catch(() => {});
} catch (e) { report.failed = e.message; code = e instanceof Stall ? 3 : 1; }
clearTimeout(hardStop);
for (let i = 0; i < 30 && chrome.exitCode === null; i++) await sleep(100);
if (chrome.exitCode === null) chrome.kill();
await sleep(200);
try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
report.errors = [...new Set(report.errors)].slice(0, 20);
if (flags.quiet) { const bad = report.steps.filter(x => x.failed); console.log(`${report.steps.length - bad.length} of ${report.steps.length} steps passed, ${report.errors.length} page errors`); bad.forEach(x => console.log(`  FAILED ${x.name}: ${x.failed}`)); report.errors.forEach(x => console.log("  " + x)); if (report.failed) console.log("  " + report.failed); }
else console.log(JSON.stringify(report, null, 1));
process.exit(code || (report.errors.length ? 1 : 0));
