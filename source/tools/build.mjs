// Assembles one design into a single page.
//   node tools/build.mjs a                      -> a/index.html          every part
//   node tools/build.mjs a --part session       -> a/out/session.html    the kit + that part only (safe while others edit theirs)
//   node tools/build.mjs a --ship               -> a/ship.html           the real thing: no preview code, the app's own name and saved progress. This is the page for Claude.
//        --out skill-ladder.html                -> puts that page somewhere else
//        --app app                              -> also app/index.html, the installable app: the same page with app-src/app-shell.html (install, offline, updates) and what a phone needs in the head
// Screens the design hasn't drawn yet fall back to reference/*.js: unstyled, but working. Each build lists them; --strict and --ship fail while there are any.
// A design folder holds: meta.json {title, fonts, themeColor:{light,dark}}, body.html, and <part>.css / <part>.js for kit, main, skills, session, pages.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), argv = process.argv.slice(2);
const id = argv.find((a, i) => !a.startsWith("--") && !["--part", "--out", "--app"].includes(argv[i - 1])), k = argv.indexOf("--part"), part = k >= 0 ? argv[k + 1] : null, ship = argv.includes("--ship"), val = f => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; }, strict = ship || argv.includes("--strict");
if (!id || !existsSync(join(root, id, "meta.json"))) { console.error("usage: node tools/build.mjs <a|b|c> [--part main|skills|session|pages] [--ship]"); process.exit(2); }
const read = p => existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n") : "";
const ALL = ["kit", "main", "skills", "session", "pages"], parts = part ? ["kit", ...part.split(",")] : ALL;
for (const p of parts) if (!ALL.includes(p)) { console.error(`unknown part "${p}"; use ${ALL.slice(1).join(", ")}`); process.exit(2); }
const meta = JSON.parse(read(`${id}/meta.json`));
const css = [read("shared/base.css"), ...parts.map(p => { const s = read(`${id}/${p}.css`); return s ? `/* ---- ${p} ---- */\n${s}` : ""; })].join("\n");
// what the design itself draws, against what every design must draw
const MUST = { kit: ["figStep"], main: ["renderToday", "renderTimer"], skills: ["renderTree", "renderLadder", "renderPanel"], session: ["renderFocus", "renderWarm", "renderAssess", "renderLock", "partyHTML"], pages: ["renderPlan", "renderLog"] };
const own = parts.map(p => read(`${id}/${p}.js`)).join("\n"), drawn = f => new RegExp(`^(async )?function ${f}\\(`, "m").test(own);
const undrawn = parts.flatMap(p => MUST[p]).filter(f => !drawn(f));
const files = [["icons.js", read("icons.js")], ["engine.js", read("shared/engine.js")], ["vm.js", read("shared/vm.js")], ["live.js", read("shared/live.js")], ...(id === "reference" || !part && !undrawn.length ? [] : ["main", "session", "pages"].map(p => [`reference/${p}.js`, read(`reference/${p}.js`)])), ...parts.map(p => [`${id}/${p}.js`, read(`${id}/${p}.js`)]), ...(ship ? [] : [["preview.js", read("shared/preview.js")]]), ["boot.js", read("shared/boot.js").replaceAll('["tree","today","plan","log"]', "VIEWS")]];
// name the file and line of a syntax error before writing anything
let bad = false;
for (const [n, s] of files) { try { new vm.Script(s, { filename: n }); } catch (e) { bad = true; console.error(`SYNTAX ERROR in ${n}: ${e.message}\n${String(e.stack).split("\n").slice(0, 3).join("\n")}`); } }
let js = files.map(([n, s]) => `// ==== ${n}\n${s}`).join("\n");
if (!bad) try { new vm.Script(js, { filename: "whole script" }); } catch (e) { bad = true; console.error(`SYNTAX ERROR when joined (usually a const or let that already exists in the engine): ${e.message}`); }
if (bad) process.exit(1);
// a design function with the same name as one of the app's own would replace it without a word, and break something far away
const HOOKS_OK = new Set([...Object.values(MUST).flat(), "renderTop", "onLive"]), names = s => [...s.matchAll(/^(?:async )?function\*? ?([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
const taken = new Map(["shared/engine.js", "shared/vm.js", "shared/live.js", "icons.js"].flatMap(f => names(read(f)).map(n => [n, f]))), seen = new Map(); let clash = false;
for (const p of ALL) for (const n of names(read(`${id}/${p}.js`))) {
  if (taken.has(n) && !HOOKS_OK.has(n)) { clash = true; console.error(`NAME CLASH: ${id}/${p}.js declares function ${n}(), which already exists in ${taken.get(n)}. Rename yours (m_… in main, k_… in skills, s_… in session, p_… in pages).`); }
  if (seen.has(n) && seen.get(n) !== p) { clash = true; console.error(`NAME CLASH: function ${n}() is in both ${id}/${seen.get(n)}.js and ${id}/${p}.js. Rename one.`); }
  seen.set(n, p);
}
if (clash) process.exit(1);
for (const p of parts) for (const [, w, n] of read(`${id}/${p}.js`).matchAll(/^(const|let|var) ([A-Za-z_$][\w$]*)/gm)) if (p !== "kit" && !n.startsWith({ main: "m_", skills: "k_", session: "s_", pages: "p_" }[p])) console.warn(`note: ${id}/${p}.js declares a top-level ${w} "${n}". Shared helpers belong in kit.js; two parts using one name break the joined build.`);
if (js.includes("</script")) { console.error('the script contains "</script"'); process.exit(1); }
// each design keeps its own saved progress, apart from the real app and the other two
if (!ship) js = js.replaceAll('"skill-ladder-', `"sl-${id}-`);
const HOSTS = ["ladder", "panel", "lock", "cam", "focus", "flow", "arcade", "party"].map(h => `<div id="${h}-host"></div>`).join("\n");
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<title>${ship && meta.name || meta.title}</title>
${ship && meta.search ? `<meta name="claude:search" content="${meta.search}">\n` : ""}<meta name="theme-color" media="(prefers-color-scheme: light)" content="${meta.themeColor.light}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${meta.themeColor.dark}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${meta.fonts}">
<style>
${css}
</style>
</head>
<body>
${read(`${id}/body.html`).trim()}
${HOSTS}
<script>
${js}
</script>
</body>
</html>
`;
const out = part ? join(root, id, "out", part.replace(/,/g, "-") + ".html") : ship && val("--out") ? join(root, val("--out")) : join(root, id, ship ? "ship.html" : "index.html");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
if (ship && val("--app")) {
  const dir = join(root, val("--app")), version = new Date().toISOString().replace(/\D/g, "").slice(0, 14), shell = read("app-src/app-shell.html").trim();
  if (!shell) { console.error("app-src/app-shell.html is missing"); process.exit(1); }
  const add = (s, mark, extra) => { if (s.split(mark).length !== 2) { console.error(`expected exactly one ${mark}`); process.exit(1); } return s.replace(mark, () => extra); };
  // an app that is open looks for app-version in this exact form to find out that there is a newer one
  let app = add(html, `\n<title>`, `
<meta name="app-version" content="${version}">
<meta name="description" content="Calisthenics skill tree with guided workouts and progress tracking.">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<title>`);
  app = add(app, "\n</body>\n</html>", `\n${shell}\n</body>\n</html>`);
  mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "index.html"), app);
  console.log(`built ${join(dir, "index.html").replaceAll("\\", "/")} (${Math.round(app.length / 1024)} KB, version ${version})`);
}
if (undrawn.length) { console[strict ? "error" : "log"](`${strict ? "NOT DONE" : "still from the reference"}: ${undrawn.join(", ")}`); if (strict) process.exitCode = 1; }
console.log(`built ${out.replaceAll("\\", "/")} (${Math.round(html.length / 1024)} KB, parts: ${parts.filter(p => read(`${id}/${p}.js`) || read(`${id}/${p}.css`)).join(", ") || "none yet"})`);
