// What happens when the app opens
// ---- Boot
const h = (location.hash || "").slice(1);
// reopen where you left off: a #tab in the link wins, otherwise the last tab you used
let lastView = null; try { lastView = localStorage.getItem("skill-ladder-view"); } catch (e) {}
if (["tree","today","plan","log"].includes(h)) view = h; else if (["tree","today","plan","log"].includes(lastView)) view = lastView;
if (wide()) sel = { t: "pull", i: Math.min(lvl("pull"), T.pull.steps.length - 1) };
render();
// bring back a guided session that was running when the app was closed (kept for 12 hours)
try {
  const saved = JSON.parse(localStorage.getItem(SESSION_KEY));
  if (saved && T[saved.tid] && T[saved.tid].steps[saved.i] && Date.now() - (saved.started || 0) < 12 * 3600e3) {
    fo = { ...saved, min: true, arm: false };
    foTick = setInterval(focusTick, 200);
    renderFocus();
  } else if (saved) localStorage.removeItem(SESSION_KEY);
} catch (e) {}
// Rep says hello once per visit, with the most useful thing first
renderRep();
setTimeout(() => { let seen = false; try { seen = sessionStorage.getItem("skill-ladder-rep"); sessionStorage.setItem("skill-ladder-rep", "1"); } catch (e) {}
  if (!seen && !fo) { repLines = repTalk(); repK = 0; repTap(); } }, 900);
