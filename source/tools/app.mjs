// Tests the installable app the way a phone meets it: from a web server, with its offline worker, from the first visit to an update.
// tools/check.mjs can't see any of this, because it opens the page as a file.
//   node tools/app.mjs <site folder>                 first visit, offline, Install button, update notice
//        --from <site folder>                        first opens the version people have now, then updates it to the new one
//        --progress <file.json>                      with this saved progress ("skill-ladder-v1"), which must come through unchanged
//        --claude <page.html> [--claude-from <page>] the page for Claude, with a stand-in for Claude's saving, compared with the older page
//        --shots <dir>                               where the pictures go (default shots/app)
//        --only update,first                         just these parts: update | midset | first | install | notice | claude
// Every part has its own server and its own browser, so they run side by side.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { connect } from "node:net";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir, setPriority, constants, freemem } from "node:os";
import { join, dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
try { setPriority(constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
const argv = process.argv.slice(2), val = f => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const site = argv[0] && !argv[0].startsWith("--") ? resolve(argv[0]) : null, from = val("--from") && resolve(val("--from"));
if (!site || !existsSync(join(site, "index.html"))) { console.error("usage: node tools/app.mjs <site folder> [--from <folder>] [--progress <file.json>] [--claude <page>] [--claude-from <page>] [--shots <dir>]"); process.exit(2); }
const shots = resolve(val("--shots") || join(dirname(fileURLToPath(import.meta.url)), "../shots/app")); for (const t of ["light", "dark"]) mkdirSync(join(shots, t), { recursive: true });
const progress = val("--progress") ? readFileSync(val("--progress"), "utf8") : JSON.stringify({ levels: { push: 4, pull: 4, lsit: 1, hs: 2 }, routine: [], logs: [], plan: null, done: [] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (good, what, more = "") => { if (!good) fails++; console.log(`  ${good ? "✓" : "✗"} ${what}${more && (!good || more.startsWith("(")) ? " " + more : ""}`); return good; };

// ---- the internet: our site, and a relay for the two font addresses. "offline" really closes both.
let root = from || site, over = {}; const socks = new Set(), BASE = "/skill-ladder/";
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".png": "image/png" };
const makeSite = () => createServer((q, r) => { const p = new URL(q.url, "http://x").pathname, f = p.startsWith(BASE) ? p.slice(BASE.length) || "index.html" : null, file = f && !f.includes("..") ? join(root, f) : null;
  if (!f || !(f in over) && !existsSync(file)) { r.writeHead(404); return r.end("not here"); }
  r.writeHead(200, { "content-type": TYPE[extname(f)] || "application/octet-stream", "cache-control": "max-age=600" }); r.end(f in over ? over[f] : readFileSync(file)); });      // ten minutes, like GitHub Pages
const makeRelay = () => { const s = createServer((q, r) => { r.writeHead(403); r.end(); });
  s.on("connect", (q, sock, head) => { const [h, p] = q.url.split(":"); sock.on("error", () => {}); if (!/^fonts\.(googleapis|gstatic)\.com$/.test(h)) return sock.destroy();
    const up = connect(+p, h, () => { sock.write("HTTP/1.1 200 OK\r\n\r\n"); up.write(head); up.pipe(sock); sock.pipe(up); }); socks.add(up); up.on("error", () => sock.destroy()); up.on("close", () => { socks.delete(up); sock.destroy(); }); }); return s; };
let servers = [], ports = [0, 0];
async function online() { servers = [makeSite(), makeRelay()]; for (const [i, s] of servers.entries()) { s.on("connection", c => { socks.add(c); c.on("close", () => socks.delete(c)); }); await new Promise((y, n) => { s.once("error", n); s.listen(ports[i], "127.0.0.1", y); }); ports[i] = s.address().port; } }
async function offline() { const all = servers.map(s => new Promise(y => s.close(y))); socks.forEach(c => c.destroy()); await Promise.all(all); servers = []; }

// ---- one browser with its own lasting profile: one phone
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
async function phone(before = "") {
  const prof = mkdtempSync(join(tmpdir(), "slapp-")), P = { errors: [] };
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${prof}`, "--no-first-run", "--disable-extensions", "--hide-scrollbars", "--mute-audio", `--proxy-server=127.0.0.1:${ports[1]}`, "--proxy-bypass-list=localhost", "--bypass-app-banner-engagement-checks", "about:blank"], { stdio: "ignore" });
  const pf = join(prof, "DevToolsActivePort"); for (let i = 0; i < 450 && !existsSync(pf); i++) await sleep(100); await sleep(150);
  const target = (await (await fetch(`http://127.0.0.1:${readFileSync(pf, "utf8").split("\n")[0].trim()}/json`)).json()).find(t => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((y, n) => { ws.onopen = y; ws.onerror = n; });
  let id = 0; const wait = new Map(), on = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w.n(new Error(d.error.message)) : w.y(d.result); } else on[d.method]?.(d.params); };
  P.send = (method, params = {}) => new Promise((y, n) => { const k = ++id, t = setTimeout(() => { wait.delete(k); n(new Error(`the browser stopped answering (${method})`)); }, 40000); wait.set(k, { y: v => { clearTimeout(t); y(v); }, n: e => { clearTimeout(t); n(e); } }); ws.send(JSON.stringify({ id: k, method, params })); });
  on["Runtime.exceptionThrown"] = p => P.errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 300));
  on["Runtime.consoleAPICalled"] = p => { if (p.type === "error") P.errors.push("console: " + p.args.map(a => a.value ?? a.description).join(" ").slice(0, 300)); };
  for (const d of ["Page", "Runtime", "Network"]) await P.send(d + ".enable");
  P.size = (w, h) => P.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: w < 700 }); await P.size(390, 844);
  const theme = t => P.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: t }] }); await theme("light");
  await P.send("Page.addScriptToEvaluateOnNewDocument", { source: `addEventListener("beforeinstallprompt", e => { if (e.isTrusted) window.__realOffer = true; });${before}` });
  P.run = async js => { const r = await P.send("Runtime.evaluate", { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 400)); return r.result.value; };
  P.until = async (js, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(120)) { try { const v = await P.run(`return (${js})`); if (v) return v; } catch {} } return null; };
  // go: open an address, or reload. Waits for the new page, not for the one that is still standing there.
  const arrive = async act => { const loaded = new Promise(y => { on["Page.loadEventFired"] = y; }); await act(); await Promise.race([loaded, sleep(20000)]); await P.run("await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))])"); await sleep(400); };
  P.open = (path = "") => arrive(() => P.send("Page.navigate", { url: `http://localhost:${ports[0]}${BASE}${path}` })); P.reload = () => arrive(() => P.send("Page.reload")); P.arrive = arrive;
  P.tap = async sel => { const b = await P.until(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getBoundingClientRect().width && !e.closest("[inert]")); if (!e) return null; const r0 = e.getBoundingClientRect(); if (r0.top < 0 || r0.bottom > innerHeight) e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = document.elementFromPoint(x, y); return e === at || e.contains(at) ? [x, y] : null; })()`, 5000);
    if (!b) throw new Error("can't tap " + sel); for (const type of ["mousePressed", "mouseReleased"]) await P.send("Input.dispatchMouseEvent", { type, x: b[0], y: b[1], button: "left", clickCount: 1 }); await sleep(420); };
  P.tab = async v => { await P.tap(`[role=tab][data-view=${v}]`); await sleep(250); };
  P.shot = async name => { for (const t of ["light", "dark"]) { await theme(t); await sleep(160); writeFileSync(join(shots, t, name + ".png"), Buffer.from((await P.send("Page.captureScreenshot", { format: "png" })).data, "base64")); } await theme("light"); };
  P.end = () => P.run("scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 250));");
  P.worker = () => P.until(`navigator.serviceWorker.controller && (await navigator.serviceWorker.getRegistration()).active?.state === "activated" && !(await navigator.serviceWorker.getRegistration()).installing`);
  P.caches = () => P.run(`const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(r => r.url.replace(location.origin + "${BASE}", "./")); return o;`);
  P.quit = async () => { await P.send("Browser.close").catch(() => {}); for (let i = 0; i < 40 && chrome.exitCode === null; i++) await sleep(100); if (chrome.exitCode === null) chrome.kill(); await sleep(200); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return P;
}

// ---- what a page makes of the saved progress. Something that isn't there without a plan or a log counts too, as long as both pages say the same.
const SUM = `const out = {}, put = (k, f) => { try { out[k] = JSON.stringify(f()) ?? "nothing"; } catch (e) { out[k] = "error: " + e.message; } }; xpCache = null; funCache = null;
  put("saved", () => state); put("rank", () => rankInfo()); put("xp", () => { const { x, strength, week, lastWeek } = xpState(); return { x, strength, week, lastWeek }; }); put("fun", () => { const F = funState(); return [F.prs.length, F.earned, F.challenge.name, F.challenge.have, F.challenge.need]; });
  put("today", () => planToday()); put("kept", () => keptDays()); put("streak", () => streak()); put("next", () => nextUnlock()); put("plan", () => state.plan && buildWeek(state.plan)); put("lock", () => lockDue());
  put("steps", () => TRACKS.map(t => t.steps.map((_, i) => [requirement(step(t.id, i)), mastery(t.id, i).msg, etaText(t.id, i), stepXp(t.id, i), nextTarget(t.id, i)]))); put("drills", () => TRACKS.map(t => [drillsFor("warm", [t.id]), drillsFor("cool", [t.id])])); return out;`;
const same = (a, b, skip = []) => Object.keys(a).filter(k => !skip.includes(k) && a[k] !== b[k]);
const fontsOk = `const f = ["20px 'Lilita One'", "800 16px Nunito"]; try { await Promise.all(f.map(x => document.fonts.load(x, "Skill"))); } catch (e) {} return ["Lilita One", "Nunito"].every(n => [...document.fonts].some(x => x.family.replace(/["']/g, "") === n && x.status === "loaded"));`;
const versionOf = html => (html.match(/name="app-version" content="([^"]+)"/) || [])[1], newVersion = versionOf(readFileSync(join(site, "index.html"), "utf8")), nowVersion = `document.querySelector('meta[name="app-version"]')?.content`;
const clean = (P, where) => { ok(!P.errors.length, `no errors ${where}`, P.errors.join(" | ")); P.errors.length = 0; };
// things at the bottom of the screen that must not lie on top of each other
const clash = sels => `const R = ${JSON.stringify(sels)}.flatMap(s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width && getComputedStyle(e).visibility !== "hidden" && !e.closest("[hidden]")).map(e => [s, e.getBoundingClientRect()])), hit = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, p] = R[i], [b, q] = R[j]; if (a !== b && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) hit.push(a + " and " + b); } return hit;`;
const FIXED = [".tabs", ".app-update", ".m-dock button", ".f-pill", ".k-mine", ".k-new", ".k-board", ".p-tray .btn"];

// a save with something to train today, for the parts that need a Start button
const training = JSON.stringify({ ...JSON.parse(progress), routine: ["push", "pull"] });
let P;
const PARTS = {
  update: [!!from, "From today's version to the new one", async () => {
    P = await phone(); const was = versionOf(readFileSync(join(from, "index.html"), "utf8"));
    await P.open(); ok(await P.worker(), "today's version runs with its offline worker", `(version ${was})`);
    await P.run(`localStorage.setItem("skill-ladder-v1", ${JSON.stringify(progress)});`); await P.reload(); await sleep(1200);
    const a = await P.run(SUM), saved = await P.run(`return localStorage.getItem("skill-ladder-v1")`); await P.shot("00-todays-version"); clean(P, "in today's version");
    root = site; await P.run(`document.dispatchEvent(new Event("visibilitychange"));`);
    ok(await P.until(`!!document.querySelector(".app-update button")`), "today's version says that a new one is ready"); await P.shot("01-todays-version-says-so");
    await P.arrive(() => P.tap(".app-update button")); await sleep(900);
    ok(await P.run(`return ${nowVersion}`) === newVersion && await P.run(`return !!document.getElementById("app-foot")`), "Update opens the new version", `(version ${newVersion})`);
    const b = await P.run(SUM), diff = same(a, b); ok(!diff.length, "every level, rank, XP and target is the same as before", diff.map(k => `${k}: ${a[k].slice(0, 120)} → ${b[k].slice(0, 120)}`).join(" | "));
    const now = await P.run(`return localStorage.getItem("skill-ladder-v1")`); ok(now === saved, "the saved progress is the same to the letter", `(${saved.length} characters)`); if (now !== saved) console.log("     before: " + saved.slice(0, 300) + "\n     after:  " + now.slice(0, 300));
    for (const [i, v] of ["today", "tree", "plan", "log"].entries()) { await P.tab(v); await P.run("scrollTo(0, 0)"); await sleep(300); await P.shot(`02-${i + 1}-${v}-after-update`); }
    clean(P, "in the new version");
    ok(await P.until(`(await caches.keys()).join() === "skill-ladder-v3"`), "the old offline copy is gone, the new one is there"); const c = await P.caches(), kept = Object.values(c).flat();
    ok(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"].every(f => kept.includes(f)) && kept.some(u => u.includes("fonts.gstatic")) && kept.some(u => u.includes("Lilita")), "the page, the icons and the fonts are kept for offline", JSON.stringify(c));
    ok(/#0B1840/i.test(await P.run(`return await (await fetch("manifest.webmanifest")).text()`)), "the manifest is the new one, not the one that was kept");
    await offline(); await P.send("Network.clearBrowserCache"); await P.reload(); await sleep(700);
    ok(await P.run(`return ${nowVersion}`) === newVersion && await P.run(fontsOk), "offline after the update it opens, with its own lettering"); ok(!same(b, await P.run(SUM)).length, "offline the progress is there"); await P.shot("03-offline-after-update");
    clean(P, "offline"); await online();
    // if the new one is no good: the old one comes back, and finds everything
    root = from; await P.reload(); await sleep(900); ok(await P.run(`return ${nowVersion}`) === was && !same(a, await P.run(SUM)).length && await P.run(`return localStorage.getItem("skill-ladder-v1")`) === saved, "going back to today's version would lose nothing"); await P.quit();
  }],
  midset: [!!from, "An update in the middle of a workout", async () => {
    P = await phone(); await P.open(); await P.worker(); await P.run(`localStorage.setItem("skill-ladder-v1", ${JSON.stringify(training)});`); await P.reload(); await sleep(600);
    await P.tab("today"); await P.tap("[data-focus]"); for (let i = 0; i < 3; i++) await P.tap("#focus-host [data-f=plus]"); await P.tap("#focus-host [data-f=done]"); await P.tap("#focus-host [data-f=pend-ok]"); await P.tap("#focus-host [data-f=skip]"); for (let i = 0; i < 2; i++) await P.tap("#focus-host [data-f=plus]");
    const was = await P.run("return fo && { tid: fo.tid, i: fo.i, sets: fo.sets, phase: fo.phase, cur: fo.cur }"); ok(was && was.sets.join() === "3" && was.cur === 2, "one set is done and the second is running in today's version", JSON.stringify(was)); await P.shot("05-set-in-todays-version");
    root = site; await P.run(`document.dispatchEvent(new Event("visibilitychange"));`); await P.until(`!!document.querySelector(".app-update button")`); await P.arrive(() => P.tap(".app-update button")); await sleep(700);
    const now = await P.run("return fo && { tid: fo.tid, i: fo.i, sets: fo.sets, phase: fo.phase, cur: fo.cur }"); ok(await P.run(`return ${nowVersion}`) === newVersion && JSON.stringify(now) === JSON.stringify(was), "after the update the workout is still there", JSON.stringify(now)); await P.shot("06-set-aside-in-the-new-version");
    await P.tap(".f-pill"); ok(await P.run(`return !fo.min && !!document.querySelector("#focus-host .focus")`), "and goes on with a tap"); await P.shot("07-set-in-the-new-version"); clean(P, "in the middle of a workout"); await P.quit();
  }],
  first: [true, "A first visit", async () => {
    P = await phone();
    await P.open(); ok(await P.worker(), "the offline worker starts"); await sleep(2500);
    const manifest = await P.send("Page.getAppManifest"), why = await P.send("Page.getInstallabilityErrors").catch(() => ({ installabilityErrors: [] }));
    ok(!manifest.errors.length && !why.installabilityErrors.length, "Chrome finds nothing against installing it", JSON.stringify([manifest.errors, why.installabilityErrors])); const real = await P.until("window.__realOffer", 4000);
    console.log(`  ${real ? "✓ and Chrome really offers it" : "- Chrome without a window makes no offer of its own, so the button is tried with a stand-in"}`);
    const kept = await P.caches(); await offline(); await P.send("Network.clearBrowserCache"); await P.reload(); await sleep(700);
    ok(await P.run(`return ${nowVersion}`) === newVersion, "without a connection it opens after that one visit"); ok(await P.run(fontsOk), "with its own lettering", "kept: " + JSON.stringify(kept)); await P.shot("10-new-and-offline");
    for (const v of ["tree", "plan", "log", "today"]) await P.tab(v); clean(P, "offline, on any tab"); await P.quit();
  }],
  install: [true, "The Install button", async () => {
    P = await phone(); await P.open(); await P.run(`localStorage.setItem("skill-ladder-v1", ${JSON.stringify(progress)});`); await P.reload(); await sleep(1200);
    await P.end(); await P.shot("20-today-end-without-install");
    await P.run(`document.querySelector(".app-install")?.remove(); const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = () => { window.__asked = (window.__asked || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); window.__held = e.defaultPrevented;`);
    ok(await P.run(`const b = document.querySelector("#app-foot .app-install"); return !!b && window.__held && b.getBoundingClientRect().height >= 44`), "it stands at the end of Today"); await P.end(); await P.shot("21-today-end");
    await P.tab("log"); await P.end(); ok(await P.run(`return !!document.querySelector("#view-log #app-foot .app-install") && document.querySelectorAll(".app-install").length === 1`), "and of Log"); await P.shot("22-log-end");
    await P.tab("tree"); await P.tab("today"); await P.tap("[data-routine]"); await P.tap("[data-routine]"); ok(await P.run(`return !!document.querySelector("#view-today #app-foot .app-install")`), "it is still there after changing tabs and the workout");
    const over1 = await P.run(`scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 200)); const f = document.getElementById("app-foot"), last = [...document.querySelectorAll("#today .m-page > *")].at(-1).getBoundingClientRect(), a = f.firstElementChild.getBoundingClientRect(), z = f.lastElementChild.getBoundingClientRect(), t = document.querySelector(".tabs").getBoundingClientRect(); return [Math.round(a.top - last.bottom), Math.round(t.top - z.bottom)];`);
    ok(over1[0] >= 8 && over1[1] >= 8, "it lies free between the page and the bar at the bottom", `(${over1[0]} px above, ${over1[1]} px below)`);
    await P.tap(".app-install"); ok(await P.run(`return window.__asked === 1 && !document.querySelector(".app-install")`), "a tap opens Chrome's question once, and the button goes"); await P.size(1180, 820); await P.end(); await P.shot("23-wide-screen"); await P.size(390, 844); clean(P, "around the Install button"); await P.quit();
  }],
  notice: [true, "The notice about a newer version", async () => {
    P = await phone(); await P.open(); await P.worker(); await P.run(`localStorage.setItem("skill-ladder-v1", ${JSON.stringify(training)});`);
    const later = "29990101000000", html = readFileSync(join(site, "index.html"), "utf8").replace(newVersion, later), news = () => P.run(`document.dispatchEvent(new Event("visibilitychange"));`);
    await P.reload(); await news(); await sleep(900); ok(await P.run(`return !document.querySelector(".app-update")`), "nothing is said while there is no newer one");
    over["index.html"] = html; await news(); ok(await P.until(`!!document.querySelector(".app-update")`), "it shows when there is one"); await sleep(500);
    for (const [i, v] of ["today", "tree", "plan", "log"].entries()) { await P.tab(v); await P.run("scrollTo(0, 0)"); await sleep(250); const hit = await P.run(clash(FIXED)); ok(!hit.length, `on ${v} it covers no button that stays in place`, hit.join("; ")); await P.shot(`30-${i + 1}-notice-${v}`); }
    await P.tab("today"); await P.tap(".m-dock [data-focus]"); await sleep(500); await P.shot("31-notice-during-a-set"); ok(await P.run(`return !!document.querySelector("#focus-host .focus") && (() => { const b = document.querySelector(".app-update").getBoundingClientRect(), at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !at.closest(".app-update"); })()`), "during a set it stays out of the way");
    for (let i = 0; i < 3; i++) await P.run(`document.querySelector("#focus-host [data-f=plus]")?.click()`);
    await P.tap("#focus-host [data-f=min]"); await sleep(400);
    for (const v of ["today", "tree", "plan", "log"]) { await P.tab(v); await P.run("scrollTo(0, 0)"); await sleep(250); const hit = await P.run(clash(FIXED)); ok(!hit.length, `with a set put aside, on ${v} too`, hit.join("; ")); await P.shot(`32-notice-set-aside-${v}`); }
    const reps = await P.run("return fo && fo.cur"); await P.tab("tree");
    await P.arrive(() => P.tap(".app-update .btn")); await sleep(600); ok(await P.run(`return ${nowVersion}`) === later, "Update opens the newer version"); ok(reps === 3 && await P.run("return !!fo && fo.cur === 3 && !!document.querySelector('.f-pill')"), "and the set you were in goes on where it was", `(${reps} reps)`); { const hit = await P.run(clash(FIXED)); ok(!hit.length, "its bar comes back without covering the signs on the tree", hit.join("; ")); await P.shot("33-back-on-the-tree"); }
    over["index.html"] = html.replace(later, "29990102000000"); await news(); await P.until(`!!document.querySelector(".app-update")`); await sleep(400); await P.tap(".app-update [aria-label=Later]"); ok(await P.run(`return !document.querySelector(".app-update")`), "Later puts it away"); await P.reload(); ok(await P.run(`return ${nowVersion}`) === "29990102000000", "and it comes by itself the next time");
    clean(P, "around the notice"); await P.quit();
  }],
  claude: [!!val("--claude"), "The page for Claude", async () => {
    const mock = `if (${JSON.stringify(progress)}) { const freeze = o => { if (o && typeof o === "object") { Object.values(o).forEach(freeze); Object.freeze(o); } return o; }, w = window.__writes = []; window.claude = { use: async n => n === "user" ? { id: async () => "u_test" } : n === "sample" ? { limits: async () => ({ images: true }) } : n === "db" ? { doc: p => ({ set: async d => { w.push(JSON.stringify(d)); window.__path = p; await new Promise(r => setTimeout(r, 300)); }, onSnapshot: f => { setTimeout(() => f({ exists: true, metadata: { hasPendingWrites: false }, data: () => freeze(JSON.parse(${JSON.stringify(progress)})) }), 500); return () => {}; } }) } : null }; }`;
    const visit = async page => { over = { "claude.html": readFileSync(page) }; P = await phone(mock); await P.open("claude.html"); await sleep(1500); const r = { sum: await P.run(SUM), sync: await P.run(`return document.getElementById("sync").textContent`), quiet: await P.run("return __writes.length") }; return r; };
    let old = null; if (val("--claude-from")) { old = await visit(resolve(val("--claude-from"))); await P.quit(); }
    const r = await visit(resolve(val("--claude"))); ok(r.sync === "Synced to your account", "it takes over the progress from the account and says so", r.sync); ok(await P.run(`return JSON.stringify(state.levels)`) === JSON.stringify(JSON.parse(progress).levels), "with the right levels");
    if (old) { const d = same(old.sum, r.sum); ok(!d.length && old.quiet === r.quiet, "the same numbers as the page people have now, and as many writes on opening", d.join(", ") + ` ${old.quiet} / ${r.quiet}`); }
    ok(await P.run(`return !!document.querySelector("[data-fuel=scan]") && !document.querySelector(".app-install, .app-update")`), "the food scanner is there; Install and the notice are not"); await P.shot("40-claude-today");
    await P.tab("today"); await P.tap("[data-routine]"); const saving = await P.until(`document.getElementById("sync").textContent === "Saving…"`, 3000), done = await P.until(`document.getElementById("sync").textContent === "Synced to your account"`, 5000);
    ok(saving && done && await P.run(`return __writes.length === ${r.quiet} + 1 && __writes.at(-1) === JSON.stringify(state) && __path === "data/users/u_test/progress"`), "a change is saved to the account, whole, in the same place"); await P.tab("log"); await P.end(); await P.shot("41-claude-log-end"); clean(P, "on the page for Claude"); await P.quit();
  }],
};
const only = val("--only") ? val("--only").split(",") : null, names = Object.keys(PARTS).filter(k => PARTS[k][0] && (!only || only.includes(k))), t0 = Date.now();
if (names.length === 1) {
  const [, title, run] = PARTS[names[0]]; console.log(title); root = ["update", "midset"].includes(names[0]) ? from : site; await online();
  try { await run(); } catch (e) { fails++; console.log("  ✗ stopped: " + e.message); try { await P.shot(`99-${names[0]}-stopped-here`); } catch {} await P?.quit().catch(() => {}); }
  if (servers.length) await offline(); process.exit(fails ? 1 : 0);
}
const out = {}, queue = [...names], many = freemem() < 1e9 ? 1 : freemem() < 1.6e9 ? 2 : 3, rest = argv.filter((a, i) => a !== "--only" && argv[i - 1] !== "--only");      // fewer browsers when the computer is short of memory
await Promise.all(Array.from({ length: many }, async () => { for (let k; (k = queue.shift());) out[k] = await new Promise(y => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...rest, "--only", k]); let o = ""; p.stdout.on("data", d => o += d); p.stderr.on("data", d => o += d); p.on("close", code => y({ code, o })); }); }));
for (const k of names) { console.log(out[k].o.trimEnd()); const n = (out[k].o.match(/^ {2}✗/gm) || []).length; fails += n || (out[k].code ? 1 : 0); }
console.log(`${fails ? `NOT YET: ${fails} problem${fails === 1 ? "" : "s"}` : "ALL GOOD"}. ${Math.round((Date.now() - t0) / 1000)} s, ${many} at once. Pictures: ${shots.replaceAll("\\", "/")}`);
process.exit(fails ? 1 : 0);
