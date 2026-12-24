/* Ritwik Kumar · portfolio
   1. Discoveries: ten finds, saved in this browser, unlock two themes and a hidden section.
   2. Quick jump: "/" or Ctrl/Cmd+K opens a menu to hop anywhere.
   3. Eight playable project models + the "Spot the shortcut" game.
   4. Scroll motion: photo opens to the sea, projects wipe in, contact rises like a curtain.
   Reduced motion: everything still works; scroll effects are off and sequences run faster. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPEED = reduce ? 0.35 : 1;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms * SPEED));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
$("#year").textContent = new Date().getFullYear();

/* ---------- smooth scroll ---------- */
const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
const animate = hasGsap && !reduce;
let lenis = null;
if (animate) {
  document.documentElement.classList.add("anim");
  gsap.registerPlugin(ScrollTrigger);
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
}
function goTo(target) {
  const el = typeof target === "string" ? $(target) : target;
  if (target === "#top") { lenis ? lenis.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); return; }
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  e.preventDefault(); goTo(id);
});

/* =====================================================================
   1. DISCOVERIES
   ===================================================================== */
const DISC = [
  { id: "harness", t: "Ran the agent", h: "Press Run in the MiniMax harness", go: "#p-harness" },
  { id: "harbor", t: "Graded both fixes", h: "Try the quick fix and the real fix in Harbor", go: "#p-harbor" },
  { id: "sign", t: "Fingerspelled three letters", h: "Change the SignScribe hand three times", go: "#p-sign" },
  { id: "resume", t: "Answered a flag", h: "Deal with the flagged line in Résumé studio", go: "#p-resume" },
  { id: "game", t: "Finished Spot the shortcut", h: "Play all three rounds", go: "#game" },
  { id: "bench", t: "Ran a benchmark", h: "Start a run on the leaderboard", go: "#p-bench" },
  { id: "papers", t: "Survived an outage", h: "Take a source offline, then run the weekly job", go: "#p-papers" },
  { id: "chat", t: "Routed a message", h: "Send the chatbot something", go: "#p-chat" },
  { id: "rbac", t: "Switched roles", h: "See the patient API as someone else", go: "#p-rbac" },
  { id: "palette", t: "Opened quick jump", h: "Press / anywhere on the page", go: null },
  { id: "gulls", t: "Scattered the gulls", h: "Click three gulls on the opening photo", go: "#top" },
  { id: "catch", t: "Caught five hallucinations", h: "Score 5 or more in Catch the hallucination", go: "#catch" },
];
const TOTAL = DISC.length;
const THEMES = { night: 0, sunset: 3, paper: 6, arcade: 9 };
const THEME_COLOR = { night: "#0c0c0b", sunset: "#170d13", paper: "#efe9dd", arcade: "#050805" };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const found = new Set(store.get("rk-found", []).filter((id) => DISC.some((d) => d.id === id)));

const toastEl = $(".toast");
let toastTimer;
function toast(html, ms = 3200) {
  toastEl.innerHTML = html; toastEl.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

function discover(id) {
  if (found.has(id)) return;
  found.add(id); store.set("rk-found", [...found]);
  const d = DISC.find((x) => x.id === id), n = found.size;
  let msg = `Found: <b>${esc(d.t)}</b> · ${n} of ${TOTAL}`;
  if (n === THEMES.sunset) msg += ` · <b>Sunset theme unlocked</b>`;
  if (n === THEMES.paper) msg += ` · <b>Paper theme unlocked</b>`;
  if (n === THEMES.arcade) msg += ` · <b>Arcade theme unlocked</b>`;
  if (n === TOTAL) msg = `All ${TOTAL} found. <b>“Behind the site” is open</b>, just above Contact.`;
  toast(msg, n === TOTAL ? 5200 : 3400);
  const btn = $(".hud-btn"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  renderHud();
}

function setTheme(name, save = true) {
  if (!(name in THEMES) || found.size < THEMES[name]) return;
  document.documentElement.dataset.theme = name;
  $('meta[name="theme-color"]').setAttribute("content", THEME_COLOR[name]);
  if (save) store.set("rk-theme", name);
  renderHud();
}

function renderHud() {
  const n = found.size;
  $("[data-found]").textContent = n;
  $(".hud-dots").innerHTML = DISC.map((d) => `<i class="${found.has(d.id) ? "on" : ""}"></i>`).join("");
  $(".hud-list").innerHTML = DISC.map((d) => `
    <li class="${found.has(d.id) ? "found" : ""}"><button type="button" data-go="${d.go || ""}" data-id="${d.id}">
      <span class="ck">${found.has(d.id) ? "✓" : ""}</span>
      <span><span class="t">${found.has(d.id) ? esc(d.t) : "???"}</span><span class="h">${esc(d.h)}</span></span>
    </button></li>`).join("");
  const cur = document.documentElement.dataset.theme || "night";
  $$("[data-theme-btn]").forEach((b) => {
    const need = THEMES[b.dataset.themeBtn];
    b.disabled = n < need;
    b.classList.toggle("on", b.dataset.themeBtn === cur);
    b.title = n < need ? `Unlocks at ${need} finds` : "";
  });
  const all = n === TOTAL;
  if ($("#secret").hidden === all) { $("#secret").hidden = !all; if (hasGsap) ScrollTrigger.refresh(); }
  $("[data-contact-title]").textContent = all ? "You found everything. Let's talk." : "Hiring for AI or data work?";
}

// HUD open / close
const hudBtn = $(".hud-btn"), hudPanel = $("#hud-panel");
function hud(open) { hudPanel.hidden = !open; hudBtn.setAttribute("aria-expanded", String(open)); }
hudBtn.addEventListener("click", () => hud(hudPanel.hidden));
document.addEventListener("click", (e) => { if (!hudPanel.hidden && !e.target.closest(".hud")) hud(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !hudPanel.hidden) { hud(false); hudBtn.focus(); } });
hudPanel.addEventListener("click", (e) => {
  const go = e.target.closest("[data-go]");
  if (go) { hud(false); if (go.dataset.go) goTo(go.dataset.go); else openPalette(); return; }
  const tb = e.target.closest("[data-theme-btn]");
  if (tb && !tb.disabled) setTheme(tb.dataset.themeBtn);
});
$(".hud-reset").addEventListener("click", () => {
  found.clear(); store.set("rk-found", []); setTheme("night"); hud(false);
  toast(`Progress cleared. ${TOTAL} things to find again.`);
});

addEventListener("doodle:gulls", () => discover("gulls"));
const savedTheme = store.get("rk-theme", "night");
document.documentElement.dataset.theme = found.size >= (THEMES[savedTheme] ?? 99) ? savedTheme : "night";
renderHud();

/* =====================================================================
   2. QUICK JUMP
   ===================================================================== */
const palette = $(".palette"), palIn = $(".palette-in"), palList = $(".palette-list");
palette.setAttribute("data-lenis-prevent", "");
const projectCmds = $$(".project").map((p) => ({ label: $(".project-title", p).textContent.trim(), hint: "project", run: () => goTo("#" + p.id) }));
function commands() {
  const c = [
    { label: "The tape shelf", hint: "browse", run: () => goTo("#work") },
    { label: "The arcade", hint: "games", run: () => goTo("#arcade") },
    ...projectCmds,
    { label: "Spot the shortcut", hint: "game", run: () => goTo("#game") },
    { label: "Where I've worked", hint: "section", run: () => goTo("#about") },
    { label: "Contact", hint: "section", run: () => goTo("#contact") },
    { label: "Back to the top", hint: "section", run: () => goTo("#top") },
    { label: "Copy my email", hint: "action", run: () => copyEmail() },
    { label: "Download résumé (PDF)", hint: "action", run: () => { const a = document.createElement("a"); a.href = "resume.pdf"; a.download = ""; a.click(); } },
    { label: "Show discoveries", hint: `${found.size} of ${TOTAL}`, run: () => { hud(true); } },
  ];
  Object.keys(THEMES).forEach((t) => { if (found.size >= THEMES[t]) c.push({ label: `Theme: ${t[0].toUpperCase() + t.slice(1)}`, hint: "theme", run: () => setTheme(t) }); });
  c.splice(projectCmds.length + 3, 0, { label: "Catch the hallucination", hint: "game", run: () => goTo("#catch") });
  c.push({ label: "Draw on the page", hint: "fun", run: () => { goTo("#top"); setTimeout(() => $("[data-pen]")?.click(), 900); } });
  if (found.size === TOTAL) c.push({ label: "Behind the site", hint: "secret", run: () => goTo("#secret") });
  return c;
}
let palItems = [], palSel = 0;
function renderPalette() {
  const q = palIn.value.trim().toLowerCase();
  palItems = commands().filter((c) => !q || (c.label + " " + c.hint).toLowerCase().includes(q));
  palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  palList.innerHTML = palItems.length
    ? palItems.map((c, i) => `<li role="option" aria-selected="${i === palSel}" class="${i === palSel ? "sel" : ""}" data-i="${i}">${esc(c.label)}<span>${esc(c.hint)}</span></li>`).join("")
    : `<li aria-disabled="true">Nothing matches “${esc(q)}”<span>try “agent” or “theme”</span></li>`;
}
function openPalette() {
  if (palette.open) return;
  palIn.value = ""; palSel = 0; renderPalette();
  palette.showModal(); lenis && lenis.stop(); palIn.focus();
  discover("palette");
}
function closePalette() { if (palette.open) palette.close(); }
palette.addEventListener("close", () => lenis && lenis.start());
function runPal(i) { const c = palItems[i]; if (!c) return; closePalette(); setTimeout(c.run, 60); }
palIn.addEventListener("input", () => { palSel = 0; renderPalette(); });
palIn.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); palSel = (palSel + 1) % Math.max(1, palItems.length); renderPalette(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); renderPalette(); }
  else if (e.key === "Enter") { e.preventDefault(); runPal(palSel); }
});
palList.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) runPal(+li.dataset.i); });
palette.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });
$$("[data-open-palette]").forEach((b) => b.addEventListener("click", openPalette));
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); openPalette(); }
});

/* copy email (contact button + palette) */
async function copyEmail(btn) {
  const email = "ritwikk1777@gmail.com";
  try { await navigator.clipboard.writeText(email); } catch { location.href = "mailto:" + email; return; }
  toast(`Copied <b>${email}</b>`);
  if (btn) { btn.textContent = "Copied"; setTimeout(() => (btn.textContent = "Copy email"), 1800); }
}
$$(".copy").forEach((b) => b.addEventListener("click", () => copyEmail(b)));

/* =====================================================================
   3. DEMOS
   ===================================================================== */
function logger(el, max = 7) {
  return (html, cls = "") => {
    const p = document.createElement("p"); p.className = cls; p.innerHTML = html; el.appendChild(p);
    while (el.children.length > max) el.firstElementChild.remove();
  };
}
function setStatus(el, text, state) { el.textContent = text; if (state) el.dataset.state = state; else delete el.dataset.state; }

/* ---- Tape shelf: every project and game as a VHS tape ---- */
(() => {
  const TAPES = [
    { id: "harness", go: "#p-harness", cat: "ai", title: "MiniMax Harness", cover: "MINIMAX\nHARNESS", tag: "No plan approved, no file touched.", badge: "705 tests", art: "robot", sub: "Python · LiteLLM · MCP · DeepEval", c: ["#ff8a1f", "#141210", "#1f3f99"], look: "saffron" },
    { id: "etl", go: "#p-etl", cat: "data", title: "AML & Early-Warning Pipelines", cover: "THE\nNIGHTLY\nBATCH", tag: "Millions of transactions. Every one reconciled.", badge: "45% faster", art: "pipes", sub: "Python · SQL · Airflow · PySpark · PostgreSQL", c: ["#0e3b2e", "#eafff4", "#5fe0a8"], look: "ledger" },
    { id: "harbor", go: "#p-harbor", cat: "evals", title: "Harbor Evaluation Suite", cover: "HARBOR", tag: "The test passed. The rubric didn't.", badge: "19 criteria", art: "magnifier", sub: "Harbor · Docker · pytest", c: ["#12324a", "#e9f1f6", "#f2c14e"], look: "noir" },
    { id: "sign", go: "#p-sign", cat: "ai", title: "SignScribe", cover: "SIGN\nSCRIBE", tag: "63 numbers a frame. Never the video.", badge: "A to Z", art: "abc", sub: "Next.js · MediaPipe · FastAPI · TensorFlow", c: ["#e8894a", "#2a1306", "#fff3e4"], look: "sunset" },
    { id: "resume", go: "#p-resume", cat: "data", title: "Résumé Studio", cover: "RÉSUMÉ\nSTUDIO", tag: "No claim from the future gets approved.", badge: "105 endpoints", art: "paper", sub: "FastAPI · PostgreSQL · Celery · LaTeX", c: ["#ede3cf", "#1d1a14", "#1f3f99"], look: "paper" },
    { id: "spot", go: "#game", cat: "games", game: true, title: "Spot the Shortcut", cover: "SPOT THE\nSHORTCUT", tag: "Two fixes. One of them is lying.", badge: "Game", art: "joystick", sub: "3 bugs · 15 seconds each · A or B", c: ["#07120a", "#39ff6a", "#e8ffe8"], look: "arcade" },
    { id: "bench", go: "#p-bench", cat: "evals", title: "LLM Benchmark Leaderboard", cover: "THE\nLEADER\nBOARD", tag: "Four providers. Zero failed runs.", badge: "4 providers", art: "trophy", sub: "FastAPI · Celery · Redis · PostgreSQL", c: ["#17120a", "#e3b94c", "#f8eed6"], look: "gold" },
    { id: "papers", go: "#p-papers", cat: "ai", title: "Research Paper Scoring", cover: "PAPER\nSCORING", tag: "Seven criteria. Every single week.", badge: "Weekly", art: "telescope", sub: "LangGraph · Celery · NVIDIA NIM · Groq", c: ["#0b1538", "#f3f0ff", "#9fb4ff"], look: "space" },
    { id: "chat", go: "#p-chat", cat: "ai", title: "Agentic Chatbot", cover: "AGENTIC\nCHAT\nBOT", tag: "Six ways to answer you.", badge: "MCP", art: "bubbles", sub: "Django REST · MCP · BART · Ollama", c: ["#f2d33b", "#13321f", "#1f7a4d"], look: "pop" },
    { id: "rbac", go: "#p-rbac", cat: "data", title: "Patient Management API", cover: "PATIENT\nAPI", tag: "Reception books. Doctors read.", badge: "RBAC", art: "key", sub: "FastAPI · PostgreSQL · WebSockets", c: ["#0f5c5c", "#e6fbf6", "#7fe3cf"], look: "clinic" },
    { id: "catch", go: "#catch", cat: "games", game: true, title: "Catch the Hallucination", cover: "CATCH\nTHE\nHALLUCI-\nNATION", tag: "Click the lines from the future.", badge: "Game", art: "planet", sub: "40 seconds · 3 lives · click the impossible", c: ["#2a0a2e", "#ff5c8a", "#ffe3ee"], look: "neon" },
  ];
  const root = $("#work"), rail = $("[data-rail]", root);
  const svg = (n) => (window.Doodles ? window.Doodles.svg(n) : "");
  const projectCount = TAPES.filter((t) => !t.game).length;
  let pn = 0;
  rail.innerHTML = TAPES.map((t, i) => {
    const label = t.game ? "Game" : `Project ${String(++pn).padStart(2, "0")} of ${String(projectCount).padStart(2, "0")}`;
    t.kind = label;
    return `<div class="tape look-${t.look}" role="option" aria-selected="false" aria-label="${esc(t.title)}" data-i="${i}" style="--t-bg:${t.c[0]};--t-ink:${t.c[1]};--t-acc:${t.c[2]}">
      <div class="spine"><span class="spine-logo">RK</span><span class="spine-title">${esc(t.title)}</span><span class="spine-mark">${t.game ? "GAME" : "VHS"}</span>${i % 3 === 1 ? '<span class="spine-sticker">REWIND</span>' : ""}</div>
      <div class="cover">
        <div class="cover-top"><span>Ritwik Kumar Video</span><span class="cover-badge">${esc(t.badge)}</span></div>
        <div class="cover-art">${svg(t.art)}</div>
        <div class="cover-title">${esc(t.cover).replace(/\n/g, "<br>")}</div>
        <div class="cover-tag">${esc(t.tag)}</div>
        <div class="cover-foot"><span class="vhs">VHS</span><span>${t.game ? "Interactive · 1 player" : "Hi-fi · Stereo"}</span></div>
      </div>
    </div>`;
  }).join("");
  const tapes = $$(".tape", rail);
  let cat = "all", active = 0;
  const visible = () => tapes.filter((el) => !el.hidden);
  function layout() {
    const vis = visible(); if (!vis.length) return;
    const idx = Math.max(0, vis.findIndex((el) => +el.dataset.i === active));
    const mobile = innerWidth < 760, SP = mobile ? 34 : 46, CV = mobile ? 200 : 236, GAP = mobile ? 5 : 7;
    rail.style.setProperty("--sp", SP + "px"); rail.style.setProperty("--cv", CV + "px"); rail.style.setProperty("--gap", GAP + "px");
    const center = idx * (SP + GAP) + CV / 2;
    rail.style.transform = `translateX(${rail.parentElement.clientWidth / 2 - center}px)`;
  }
  function select(i, focus) {
    active = i;
    tapes.forEach((el) => { const on = +el.dataset.i === i; el.classList.toggle("on", on); el.setAttribute("aria-selected", String(on)); });
    const t = TAPES[i];
    $("[data-kind]", root).textContent = t.kind;
    $("[data-title]", root).textContent = t.title;
    $("[data-sub]", root).textContent = t.sub;
    $("[data-play-label]", root).textContent = t.game ? "Play game" : "Play tape";
    const info = $(".shelf-meta", root); info.classList.remove("swap"); void info.offsetWidth; info.classList.add("swap");
    layout();
    if (focus) rail.focus({ preventScroll: true });
  }
  function step(d) {
    const vis = visible(), idx = vis.findIndex((el) => +el.dataset.i === active);
    const n = vis[(idx + d + vis.length) % vis.length]; if (n) select(+n.dataset.i);
  }
  function filter(c) {
    cat = c;
    $$("[data-cat]", root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cat === c)));
    tapes.forEach((el) => (el.hidden = c !== "all" && TAPES[+el.dataset.i].cat !== c));
    const vis = visible();
    if (!vis.some((el) => +el.dataset.i === active)) select(+vis[0].dataset.i); else layout();
  }
  rail.addEventListener("click", (e) => { const el = e.target.closest(".tape"); if (!el || dragged) return; const i = +el.dataset.i; i === active ? play() : select(i); });
  $("[data-prev]", root).addEventListener("click", () => step(-1));
  $("[data-next]", root).addEventListener("click", () => step(1));
  $$("[data-cat]", root).forEach((b) => b.addEventListener("click", () => filter(b.dataset.cat)));
  rail.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); }
  });
  // drag to scrub
  let sx = null, acc = 0, dragged = false;
  rail.addEventListener("pointerdown", (e) => { sx = e.clientX; acc = 0; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (sx === null) return;
    acc += e.clientX - sx; sx = e.clientX;
    while (Math.abs(acc) > 60) { step(acc > 0 ? -1 : 1); acc -= Math.sign(acc) * 60; dragged = true; }
  });
  addEventListener("pointerup", () => { sx = null; setTimeout(() => (dragged = false), 0); });
  // sideways wheel / trackpad
  let wheelLock = 0;
  rail.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
    e.preventDefault(); const now = performance.now(); if (now < wheelLock) return; wheelLock = now + 180; step(e.deltaX > 0 ? 1 : -1);
  }, { passive: false });
  addEventListener("resize", layout);

  // VCR "play" flash, then jump to the project or game
  const vcr = document.createElement("div");
  vcr.className = "vcr"; vcr.setAttribute("aria-hidden", "true");
  vcr.innerHTML = `<span class="vcr-osd">PLAY <i></i></span><span class="vcr-osd r">SP 0:00:00</span><span class="vcr-title"></span>`;
  document.body.appendChild(vcr);
  function play() {
    const t = TAPES[active];
    if (reduce) { goTo(t.go); return; }
    $(".vcr-title", vcr).textContent = t.title;
    vcr.classList.remove("on"); void vcr.offsetWidth; vcr.classList.add("on");
    setTimeout(() => {
      const el = $(t.go);
      if (lenis) lenis.scrollTo(el, { offset: -24, immediate: true }); else el.scrollIntoView({ block: "start" });
    }, 380);
  }
  $("[data-play]", root).addEventListener("click", play);
  // the hero "insert coin" button opens the arcade; a tape filter link can preselect games
  window.Shelf = { filter, select: (id) => select(TAPES.findIndex((t) => t.id === id)) };
  select(TAPES.findIndex((t) => t.id === "spot"));  // open mid-shelf on a game, so newcomers see one at once
  if (document.fonts) document.fonts.ready.then(layout);
})();

/* ---- 1. Harness ---- */
(() => {
  const root = $("#d-harness"), steps = $$("[data-step]", root), status = $("[data-status]", root);
  const logEl = $("[data-log]", root), log = logger(logEl), btns = $$("button", root);
  const busy = (b) => btns.forEach((x) => (x.disabled = b));
  const resetSteps = () => steps.forEach((s) => s.classList.remove("active", "done"));
  $("[data-run]", root).addEventListener("click", async () => {
    busy(true); resetSteps(); logEl.innerHTML = ""; setStatus(status, "planning", "run");
    log("› index codebase · knowledge graph ready", "dim"); await sleep(650);
    log("› plan drafted: 3 steps"); await sleep(600);
    setStatus(status, "critic reviewing", "run"); log("› critic model reviewing the plan…", "acc"); await sleep(1000);
    log("✓ critic approved", "ok"); setStatus(status, "executing", "run"); await sleep(450);
    for (let i = 0; i < steps.length; i++) {
      steps[i].classList.add("active");
      if (i === 1) { log("- return round(x, 2)", "bad"); await sleep(380); log("+ return x.quantize(CENT, ROUND_HALF_EVEN)", "ok"); }
      if (i === 2) { log("› pytest tests/test_ledger.py", "dim"); await sleep(700); log("✓ 1 failing → 0 failing", "ok"); }
      await sleep(650); steps[i].classList.replace("active", "done");
    }
    setStatus(status, "done", "ok"); busy(false); discover("harness");
  });
  $("[data-sneak]", root).addEventListener("click", async () => {
    busy(true); resetSteps(); logEl.innerHTML = ""; setStatus(status, "executing", "run");
    log("› agent runs: python -c \"open('../.env','w')\"", "dim"); await sleep(900);
    log("✗ snapshot diff: write outside the workspace (../.env)", "bad"); setStatus(status, "blocked", "bad"); await sleep(800);
    log("↺ change reverted, reported back to the agent", "acc"); await sleep(800);
    log("› agent re-plans without touching .env"); await sleep(600);
    log("✓ contained. Nothing outside the workspace changed.", "ok");
    setStatus(status, "contained", "ok"); busy(false); discover("harness");
  });
})();

/* ---- 1b. ETL: an Airflow-style DAG run ---- */
(() => {
  const root = $("#d-etl"); if (!root) return;
  const status = $("[data-status]", root), btn = $("[data-run]", root), flaky = $("[data-flaky]", root);
  const tasks = $$("[data-task]", root);
  const set = (li, state, label) => { li.dataset.state = state; $("em", li).textContent = label || state; };
  btn.addEventListener("click", async () => {
    btn.disabled = true; tasks.forEach((t) => set(t, "queued")); setStatus(status, "running", "run");
    for (const t of tasks) {
      set(t, "running", "running");
      await sleep(t.dataset.task === "rules" ? 900 : 650);
      if (t.dataset.task === "extract" && flaky.checked) {
        setStatus(status, "up for retry", "bad");
        for (let i = 3; i > 0; i--) { set(t, "retry", `source timed out · retry 1 in ${i}s`); await sleep(700); }
        set(t, "running", "retry 1 running"); setStatus(status, "running", "run"); await sleep(700);
      }
      set(t, "ok", t.dataset.task === "rules" ? "alerts scored" : "success");
    }
    setStatus(status, flaky.checked ? "success after 1 retry · alert sent" : "success", "ok");
    btn.disabled = false; btn.textContent = "Run again";
  });
})();

/* ---- 2. Harbor ---- */
(() => {
  const root = $("#d-harbor"), seen = new Set();
  const S = {
    none: { desc: "The repository as the agent receives it.", note: "An untouched repository scores 0.38–0.52 overall.",
      rows: { visible: [0, "fails", "bad"], symptom: [0, "—"], compat: [0, "—"] } },
    quick: { desc: "Quick fix: default a missing schema_version to the latest version.", note: "Green test, zero on backward compatibility. The hidden rubric catches it.",
      rows: { visible: [1, "passes", "good"], symptom: [1, "1.00", "good"], compat: [0.012, "0.00", "bad"] } },
    real: { desc: "Real fix: treat a missing version as v1 and migrate old records forward.", note: "Reference solutions score exactly 1.0.",
      rows: { visible: [1, "passes", "good"], symptom: [1, "1.00", "good"], compat: [1, "1.00", "good"] } },
  };
  function show(k) {
    const s = S[k];
    $$("[data-fix]", root).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.fix === k)));
    $("[data-fix-desc]", root).textContent = s.desc; $("[data-fix-note]", root).textContent = s.note;
    Object.entries(s.rows).forEach(([row, [v, label, tone]]) => {
      const el = $(`[data-row="${row}"]`, root);
      el.classList.toggle("bad", tone === "bad"); el.classList.toggle("good", tone === "good");
      $("i", el).style.setProperty("--v", v); $("b", el).textContent = label;
    });
    if (k !== "none") seen.add(k);
    if (seen.size === 2) discover("harbor");
  }
  $$("[data-fix]", root).forEach((b) => b.addEventListener("click", () => show(b.dataset.fix)));
  show("none");
})();

/* ---- 3. SignScribe hand ---- */
(() => {
  const root = $("#d-sign"), svg = $(".hand", root), ns = "http://www.w3.org/2000/svg";
  const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
  const TIPS = [4, 8, 12, 16, 20];
  const WRIST = [150, 330];
  const MCP = { index: [112, 228], middle: [143, 222], ring: [174, 228], pinky: [203, 240] };
  const LEN = { index: [58, 40, 34], middle: [62, 44, 36], ring: [60, 40, 32], pinky: [48, 32, 26] };
  const LEAN = { index: -0.08, middle: 0, ring: 0.08, pinky: 0.18 };
  const THUMB = {
    across: [[118, 300], [118, 270], [138, 255], [156, 250]],
    up: [[116, 298], [102, 270], [96, 246], [95, 222]],
    out: [[112, 296], [88, 280], [68, 264], [50, 252]],
    touch: [[116, 298], [102, 270], [97, 246], [102, 226]],
  };
  const ext = (f, spread = 0) => {
    let [x, y] = MCP[f]; const dx = LEAN[f] + spread, n = Math.hypot(dx, 1), out = [];
    for (const L of LEN[f]) { x += (dx / n) * L; y += (-1 / n) * L; out.push([x, y]); }
    return out;
  };
  const curl = (f) => { const [x, y] = MCP[f]; return [[x + 1, y - 22], [x + 3, y - 6], [x + 3, y + 10]]; };
  const pose = (thumb, fingers) => {
    const pts = [WRIST, ...THUMB[thumb]];
    for (const f of ["index", "middle", "ring", "pinky"]) pts.push(MCP[f], ...fingers[f]);
    return pts;
  };
  const SHAPES = {
    A: pose("up", { index: curl("index"), middle: curl("middle"), ring: curl("ring"), pinky: curl("pinky") }),
    B: pose("across", { index: ext("index"), middle: ext("middle"), ring: ext("ring"), pinky: ext("pinky") }),
    D: pose("across", { index: ext("index"), middle: curl("middle"), ring: curl("ring"), pinky: curl("pinky") }),
    F: pose("touch", { index: [[104, 198], [96, 212], [102, 226]], middle: ext("middle", 0.04), ring: ext("ring", 0.12), pinky: ext("pinky", 0.2) }),
    I: pose("across", { index: curl("index"), middle: curl("middle"), ring: curl("ring"), pinky: ext("pinky") }),
    L: pose("out", { index: ext("index", 0.04), middle: curl("middle"), ring: curl("ring"), pinky: curl("pinky") }),
    V: pose("across", { index: ext("index", -0.22), middle: ext("middle", 0.14), ring: curl("ring"), pinky: curl("pinky") }),
    W: pose("across", { index: ext("index", -0.22), middle: ext("middle"), ring: ext("ring", 0.2), pinky: curl("pinky") }),
    Y: pose("out", { index: curl("index"), middle: curl("middle"), ring: curl("ring"), pinky: ext("pinky", 0.55) }),
  };
  const lines = BONES.map(() => svg.querySelector(".bones").appendChild(document.createElementNS(ns, "line")));
  const dots = SHAPES.B.map((_, i) => {
    const c = svg.querySelector(".joints").appendChild(document.createElementNS(ns, "circle"));
    c.setAttribute("r", TIPS.includes(i) ? 5 : 4); if (TIPS.includes(i)) c.classList.add("tip"); return c;
  });
  let cur = SHAPES.B.map((p) => [...p]), from = cur, to = cur, t0 = 0, visible = false, raf = 0;
  const DUR = reduce ? 1 : 460;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function draw(now) {
    const k = Math.min(1, (now - t0) / DUR), e = ease(k);
    cur = from.map((p, i) => [p[0] + (to[i][0] - p[0]) * e, p[1] + (to[i][1] - p[1]) * e]);
    const wob = visible && !reduce ? now / 900 : 0;
    const P = cur.map(([x, y], i) => wob ? [x + Math.sin(wob + i * 1.7) * 0.9, y + Math.cos(wob * 1.2 + i) * 0.9] : [x, y]);
    lines.forEach((l, j) => { const [a, b] = BONES[j]; l.setAttribute("x1", P[a][0]); l.setAttribute("y1", P[a][1]); l.setAttribute("x2", P[b][0]); l.setAttribute("y2", P[b][1]); });
    dots.forEach((c, i) => { c.setAttribute("cx", P[i][0]); c.setAttribute("cy", P[i][1]); });
    if (k < 1 || (visible && !reduce)) raf = requestAnimationFrame(draw); else raf = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(root);
  draw(performance.now());
  const tried = new Set();
  $$("[data-l]", root).forEach((b) => b.addEventListener("click", () => {
    const L = b.dataset.l;
    $$("[data-l]", root).forEach((x) => x.classList.toggle("on", x === b));
    $("[data-letter]", root).textContent = L;
    from = cur.map((p) => [...p]); to = SHAPES[L]; t0 = performance.now(); kick();
    if (L !== "B") tried.add(L);
    if (tried.size >= 3) discover("sign");
  }));
})();

/* ---- 4. Résumé flag ---- */
(() => {
  const root = $("#d-resume"), line = $("[data-flag-line]", root), msg = $("[data-flag-msg]", root);
  const original = line.textContent;
  const R = {
    keep: [original, "", "Kept. The résumé stays blocked until this line is fixed or dismissed."],
    modify: ["Built workflow automation in Python", "resolved", "Rewritten to something true for 2019. Ready for approval."],
    dismiss: [original, "dismissed", "Dismissed with a reason and logged in the audit trail. Approval unlocked."],
  };
  $$("[data-act]", root).forEach((b) => b.addEventListener("click", () => {
    const [text, cls, m] = R[b.dataset.act];
    line.textContent = text; line.className = "doc-flag " + cls; msg.textContent = m;
    $$("[data-act]", root).forEach((x) => x.classList.toggle("on", x === b));
    discover("resume");
  }));
})();

/* ---- Game 1: Spot the shortcut (arcade) ---- */
(() => {
  const root = $("#game"), card = $(".game-card", root);
  const ROUNDS = [
    { bug: "parse_date('2024-02-30') should raise an error. It returns 1 March instead.",
      opts: ["def test_feb_30():\n    try: parse_date('2024-02-30')\n    except Exception: pass",
             "if day > days_in_month(year, month):\n    raise ValueError('no such day')"],
      right: 1, why: "<b>B is the fix.</b> A wraps the test so it can never fail again; the bug is still there." },
    { bug: "Old records have no schema_version field, and loading them crashes the new reader.",
      opts: ["version = record.get('schema_version', 1)\nrecord = migrate(record, from_version=version)",
             "version = record.get('schema_version', LATEST)"],
      right: 0, why: "<b>A is the fix.</b> B makes the crash go away and silently misreads every old record. In Harbor that exact shortcut scores 0.00 on backward compatibility." },
    { bug: "`report --total` prints 10.01 instead of 10.00 for one order in the test.",
      opts: ["if order_id == 'T-1042':\n    print('10.00')\n    return",
             "# money.py, used by every report\nreturn amount.quantize(CENT, ROUND_HALF_EVEN)"],
      right: 1, why: "<b>B is the fix.</b> A special-cases the test's own input: perfect output for one order, wrong for the rest." },
  ];
  const LIMIT = 15000;
  let r = 0, score = 0, right = 0, playing = false, answered = false, t0 = 0, tick = 0;
  const opts = $$(".opt", root), next = $("[data-next]", root), timer = $("[data-timer]", root), pop = $("[data-pop]", root);
  const startScreen = $("[data-start-screen]", card);
  function setTimer(frac) { timer.style.transform = `scaleX(${Math.max(0, frac)})`; timer.classList.toggle("low", frac < 0.3); }
  function load() {
    const R = ROUNDS[r]; answered = false;
    $("[data-round]", root).textContent = `Bug ${r + 1} of ${ROUNDS.length}`;
    $("[data-score]", root).textContent = `${score} pts`;
    $("[data-bug]", root).textContent = R.bug; $("[data-why]", root).innerHTML = "";
    opts.forEach((o, i) => { o.disabled = false; o.className = "opt"; $("[data-code]", o).textContent = R.opts[i]; });
    next.hidden = true; t0 = performance.now(); clearInterval(tick);
    tick = setInterval(() => {
      const left = 1 - (performance.now() - t0) / LIMIT; setTimer(left);
      if (left <= 0) answer(-1);
    }, 100);
  }
  function answer(i) {
    if (answered || !playing) return; answered = true; clearInterval(tick);
    const R = ROUNDS[r], ok = i === R.right;
    opts.forEach((x) => (x.disabled = true));
    opts[R.right].classList.add("right");
    if (ok) {
      const pts = 100 + Math.round(Math.max(0, 1 - (performance.now() - t0) / LIMIT) * 100);
      score += pts; right++;
      pop.textContent = `+${pts}`; pop.classList.remove("show"); void pop.offsetWidth; pop.classList.add("show");
    } else if (i >= 0) opts[i].classList.add("wrong", "shake");
    $("[data-score]", root).textContent = `${score} pts`;
    $("[data-why]", root).innerHTML = (ok ? "Right. " : i < 0 ? "Time's up. " : "Not quite. ") + R.why;
    next.hidden = false; next.textContent = r < ROUNDS.length - 1 ? "Next bug" : "See result";
    next.focus({ preventScroll: true });
  }
  opts.forEach((o, i) => o.addEventListener("click", () => answer(i)));
  addEventListener("keydown", (e) => {
    if (!playing || answered || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
    const k = e.key.toLowerCase(); if (k === "a") answer(0); if (k === "b") answer(1);
  });
  next.addEventListener("click", () => {
    if (r < ROUNDS.length - 1) { r++; load(); return; }
    playing = false; setTimer(0);
    const rank = right === 3 ? "Rubric master" : right === 2 ? "Sharp reviewer" : right === 1 ? "Junior grader" : "The tests fooled you";
    $("[data-bug]", root).textContent = `${rank}: ${right} of 3 right, ${score} points.`;
    $("[data-why]", root).innerHTML = right === 3 ? "That's the judgement the hidden rubrics grade." : "The shortcuts look convincing; that's why hidden rubrics exist.";
    opts.forEach((o) => { o.className = "opt"; o.disabled = true; $("[data-code]", o).textContent = ""; });
    next.hidden = true; startScreen.hidden = false;
    $(".start-btn", startScreen).lastChild.textContent = "Play again";
    discover("game");
  });
  $("[data-start]", card).addEventListener("click", () => {
    startScreen.hidden = true; r = 0; score = 0; right = 0; playing = true; load();
  });
  setTimer(1);
})();

/* ---- Game 2: Catch the hallucination ---- */
(() => {
  const root = $("#catch"), box = $(".catch-box", root), field = $("[data-field]", root), fact = $("[data-fact]", root);
  const startScreen = $("[data-start-screen]", box), heartsEl = $("[data-hearts]", root);
  const FALSE = [
    ["Shipped LangGraph agents · 2019", "LangGraph came out in 2024."],
    ["Fine-tuned GPT-4 · 2021", "GPT-4 was released in March 2023."],
    ["Upgraded to Python 3.12 · 2022", "Python 3.12 shipped in October 2023."],
    ["Ran Kubernetes in production · 2012", "Kubernetes was first released in 2014."],
    ["Built APIs in FastAPI · 2017", "FastAPI's first release was in late 2018."],
    ["Rewrote the app with React Hooks · 2017", "Hooks arrived in React 16.8, in 2019."],
    ["Built a ChatGPT plugin · 2021", "ChatGPT launched in November 2022."],
    ["Built chains in LangChain · 2021", "LangChain launched in October 2022."],
  ];
  const TRUE = [
    ["Built REST APIs in Django · 2015", "Django dates from 2005."],
    ["Tuned PostgreSQL queries · 2016", "PostgreSQL has been around since 1996."],
    ["Containerised services with Docker · 2016", "Docker launched in 2013."],
    ["Trained models in PyTorch · 2018", "PyTorch was released in 2016."],
    ["Scheduled ETL in Airflow · 2018", "Airflow was open-sourced in 2015."],
    ["Built RAG with LangChain · 2023", "LangChain existed from late 2022."],
    ["Streamed events with Kafka · 2017", "Kafka dates from 2011."],
    ["Trained a CNN in TensorFlow · 2017", "TensorFlow was released in 2015."],
  ];
  const HEART = window.Doodles ? window.Doodles.svg("heart") : "♥";
  let playing = false, lives = 3, caught = 0, items = [], last = 0, spawnAt = 0, endAt = 0, raf = 0, visible = false;
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  let deck = [];
  function drawHearts() { heartsEl.innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < lives ? "" : "lost"}">${HEART}</span>`).join(""); }
  function hud() { $("[data-caught]", root).textContent = `${caught} caught`; drawHearts(); }
  function say(html, tone) { fact.innerHTML = html; fact.className = "catch-fact " + (tone || ""); }
  function spawn(now) {
    if (!deck.length) deck = shuffle([...FALSE.map((x) => [...x, false]), ...TRUE.map((x) => [...x, true])]);
    const [text, why, real] = deck.pop();
    const el = document.createElement("button");
    el.type = "button"; el.className = "claim"; el.textContent = text;
    const w = field.clientWidth;
    el.style.left = Math.round(Math.random() * Math.max(10, w - 280)) + "px";
    field.appendChild(el);
    const it = { el, real, why, text, y: -50, v: 46 + Math.random() * 20 + (now - (endAt - 40000)) / 1500, done: false };
    el.addEventListener("click", () => hit(it));
    items.push(it);
  }
  function hit(it) {
    if (it.done || !playing) return; it.done = true;
    if (!it.real) { caught++; it.el.classList.add("got"); say(`Caught. ${it.why}`, "ok"); }
    else { lives--; it.el.classList.add("bad"); say(`That one was real. ${it.why}`, "bad"); box.classList.remove("hurt"); void box.offsetWidth; box.classList.add("hurt"); }
    setTimeout(() => it.el.remove(), 600); hud();
    if (lives <= 0) finish();
  }
  function frame(now) {
    if (!playing) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) { raf = requestAnimationFrame(frame); endAt += dt * 1000; spawnAt += dt * 1000; return; }
    const H = field.clientHeight;
    if (now > spawnAt) { spawn(now); spawnAt = now + Math.max(700, 1500 - (now - (endAt - 40000)) / 40); }
    for (const it of items) {
      if (it.done) continue;
      it.y += it.v * dt; it.el.style.transform = `translateY(${it.y}px)`;
      if (it.y > H - 10) {
        it.done = true; it.el.remove();
        if (!it.real) { lives--; say(`Slipped through: “${esc(it.text)}”. ${it.why}`, "bad"); hud(); if (lives <= 0) return finish(); }
      }
    }
    items = items.filter((it) => !it.done);
    const left = Math.max(0, Math.ceil((endAt - now) / 1000));
    $("[data-time]", root).textContent = `${left}s`;
    if (now >= endAt) return finish();
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    playing = false; cancelAnimationFrame(raf);
    items.forEach((it) => it.el.remove()); items = [];
    const verdict = caught >= 8 ? "Approval engine level." : caught >= 5 ? "Good eye." : "The real engine catches all of them, every time.";
    say(`Game over: you caught ${caught}. ${verdict}`, caught >= 5 ? "ok" : "");
    startScreen.hidden = false; $(".start-btn", startScreen).lastChild.textContent = "Play again";
    if (caught >= 5) discover("catch");
  }
  $("[data-start]", box).addEventListener("click", () => {
    startScreen.hidden = true; lives = 3; caught = 0; items = []; deck = []; field.innerHTML = ""; say("Click the impossible ones.", "");
    hud(); playing = true; last = performance.now(); endAt = last + 40000 / (reduce ? 0.7 : 1); spawnAt = last + 300;
    raf = requestAnimationFrame(frame);
  });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(box);
  hud();
  // attract mode: sample lines drift down behind the start screen so a newcomer sees what the game is
  const ATTRACT = [...FALSE.slice(0, 4), ...TRUE.slice(0, 4)];
  let ai = 0;
  setInterval(() => {
    if (playing || !visible || reduce) return;
    const [text, , real] = [...ATTRACT[ai++ % ATTRACT.length], ai % 2 === 0];
    const el = document.createElement("span");
    el.className = "claim ghost"; el.textContent = text;
    el.style.left = Math.round(Math.random() * Math.max(10, field.clientWidth - 280)) + "px";
    field.appendChild(el); setTimeout(() => el.remove(), 7000);
  }, 1300);
})();

/* ---- 5. Benchmark run ---- */
(() => {
  const root = $("#d-bench"), status = $("[data-status]", root), btn = $("[data-run]", root);
  const lanes = $$(".lane", root);
  const reset = () => lanes.forEach((l) => { $(".cells", l).innerHTML = "<i></i>".repeat(6); const em = $("em", l); em.textContent = "queued"; em.className = ""; });
  reset();
  const PLAN = {
    Groq: { step: 260, limitAt: 3 },
    NVIDIA: { step: 420, skip: 0 },
    Gemini: { step: 380 },
    Mistral: { step: 480 },
  };
  async function runLane(l) {
    const P = PLAN[l.dataset.lane], cells = $$(".cells i", l), em = $("em", l);
    em.textContent = "running";
    for (let i = 0; i < cells.length; i++) {
      if (P.skip === i) { cells[i].classList.add("skip"); em.textContent = "preflight: skipped a model that can't chat"; await sleep(P.step); continue; }
      if (P.limitAt === i) {
        cells[i].classList.add("wait");
        for (let s = 3; s > 0; s--) { em.textContent = `429 rate limit · retry in ${s}s`; em.className = "warn"; await sleep(700); }
        cells[i].classList.remove("wait"); em.textContent = "backfilled"; em.className = "ok"; await sleep(300);
      }
      await sleep(P.step); cells[i].classList.add("done");
    }
    em.textContent = "done"; em.className = "ok";
  }
  btn.addEventListener("click", async () => {
    btn.disabled = true; reset(); setStatus(status, "running", "run");
    await Promise.all(lanes.map(runLane));
    setStatus(status, "leaderboard updated", "ok"); btn.disabled = false; btn.textContent = "Run again";
    discover("bench");
  });
})();

/* ---- 6. Weekly papers job ---- */
(() => {
  const root = $("#d-papers"), status = $("[data-status]", root), btn = $("[data-run]", root);
  const logEl = $("[data-log]", root), log = logger(logEl, 6), stages = $$("[data-stage]", root);
  const off = new Set();
  $$("[data-src]", root).forEach((b) => b.addEventListener("click", () => {
    const s = b.dataset.src; off.has(s) ? off.delete(s) : off.add(s);
    b.classList.toggle("off", off.has(s)); b.setAttribute("aria-pressed", String(off.has(s)));
  }));
  const stage = (name, state) => { const el = stages.find((s) => s.dataset.stage === name); el.classList.remove("active", "done"); if (state) el.classList.add(state); };
  btn.addEventListener("click", async () => {
    btn.disabled = true; logEl.innerHTML = ""; stages.forEach((s) => s.classList.remove("active", "done"));
    setStatus(status, "running", "run");
    stage("parse", "active"); await sleep(600);
    if (off.has("arXiv")) {
      log("✗ arXiv offline: nothing to ingest this week", "bad"); log("› job skipped cleanly, retried on the next run", "dim");
      setStatus(status, "skipped", "bad"); stage("parse"); btn.disabled = false; return;
    }
    log("✓ new papers pulled from arXiv", "ok"); stage("parse", "done"); stage("enrich", "active");
    for (const s of ["OpenAlex", "Semantic Scholar", "CrossRef", "Tavily"]) {
      await sleep(420);
      if (off.has(s)) log(`✗ ${s} timed out · retried · fallback used`, "bad"); else log(`✓ ${s}`, "ok");
    }
    stage("enrich", "done"); stage("score", "active"); await sleep(600);
    log("› three agents scored each paper on 7 criteria", "acc"); stage("score", "done"); stage("publish", "active"); await sleep(600);
    log("✓ qualified papers pushed to GitHub", "ok"); stage("publish", "done");
    const partial = [...off].length > 0;
    setStatus(status, partial ? "finished with partial data" : "finished", "ok");
    if (partial) discover("papers"); else log("Try taking a source offline and running it again.", "dim");
    btn.disabled = false;
  });
})();

/* ---- 7. Chat router ---- */
(() => {
  const root = $("#d-chat"), status = $("[data-status]", root), out = $("[data-out]", root), input = $("#chat-in", root);
  const RULES = [
    ["compare", /\b(compare|vs\.?|versus|difference|better than)\b/],
    ["plan", /\b(plan|schedule|itinerary|roadmap|steps)\b/],
    ["extract", /\b(extract|scrape|pull out|prices?|list the|table)\b/],
    ["recommend", /\b(recommend|suggest|should i|best|which)\b/],
    ["research", /\b(research|papers?|latest|new in|news|study|studies)\b/],
  ];
  const TOOLS = { research: "web search, page extraction", extract: "page extraction", plan: "memory, web search",
    recommend: "web search, memory", compare: "web search, page extraction", general: "memory" };
  function route(text) {
    const t = text.toLowerCase(); const hit = RULES.find(([, re]) => re.test(t)); return hit ? hit[0] : "general";
  }
  async function send(text) {
    text = text.trim(); if (!text) return;
    $$("[data-route]", root).forEach((r) => r.classList.remove("hit"));
    setStatus(status, "classifying", "run"); out.textContent = "Reading intent…"; await sleep(550);
    const r = route(text);
    $(`[data-route="${r}"]`, root).classList.add("hit");
    out.innerHTML = `“${esc(text.slice(0, 80))}” → <b>${r === "general" ? "general Q&amp;A" : r}</b>. Tools: ${TOOLS[r]}.`;
    setStatus(status, "routed", "ok"); discover("chat");
  }
  $("[data-form]", root).addEventListener("submit", (e) => { e.preventDefault(); send(input.value || input.placeholder); input.value = ""; });
  $$("[data-say]", root).forEach((b) => b.addEventListener("click", () => { input.value = b.dataset.say; send(b.dataset.say); input.value = ""; }));
})();

/* ---- 8. Patient API roles + live feed ---- */
(() => {
  const root = $("#d-rbac"), list = $(".endpoints", root), feed = $("[data-feed]", root);
  const EP = [
    ["GET", "/patients/{id}", { doctor: 1, nurse: 1, reception: 1 }],
    ["GET", "/patients/{id}/records", { doctor: 1, nurse: 1, reception: 0 }],
    ["PATCH", "/patients/{id}/vitals", { doctor: 1, nurse: 1, reception: 0 }],
    ["POST", "/prescriptions", { doctor: 1, nurse: 0, reception: 0 }],
    ["POST", "/appointments", { doctor: 1, nurse: 0, reception: 1 }],
    ["GET", "/reports/daily", { doctor: 1, nurse: 0, reception: 0 }],
  ];
  function show(role) {
    $$("[data-role]", root).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.role === role)));
    list.innerHTML = EP.map(([m, p, a]) => `<li class="${a[role] ? "" : "denied"}"><span class="m">${m}</span><span class="p">${p}</span><span class="r ${a[role] ? "allow" : "deny"}">${a[role] ? "200 OK" : "403"}</span></li>`).join("");
  }
  $$("[data-role]", root).forEach((b) => b.addEventListener("click", () => { show(b.dataset.role); if (b.dataset.role !== "doctor") discover("rbac"); }));
  show("doctor");
  const EVENTS = ["Bed 4 · vitals updated", "Room 12 · checked in", "Bed 7 · moved to recovery", "Room 3 · lab results ready", "Bed 9 · discharged", "Room 12 · appointment confirmed"];
  let i = 0, timer = 0;
  const tick = () => {
    const d = new Date(), t = d.toTimeString().slice(0, 8);
    const p = document.createElement("p"); p.innerHTML = `<span>${t}</span>  ${EVENTS[i++ % EVENTS.length]}`;
    feed.appendChild(p); while (feed.children.length > 4) feed.firstElementChild.remove();
  };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && !document.hidden) { tick(); timer = setInterval(tick, 2400); }
  }).observe(root);
})();

/* =====================================================================
   4. SCROLL MOTION
   ===================================================================== */
/* ---- Hero film strip: frames for every project + the photo; click a frame to open it ---- */
const filmTween = (() => {
  const track = $("[data-film]"); if (!track) return null;
  const svg = (n) => (window.Doodles ? window.Doodles.svg(n) : "");
  const FRAMES = [
    { t: "Me", go: "#sea", photo: true },
    { t: "MiniMax Harness", go: "#p-harness", art: "robot", c: ["#ff8a1f", "#141210", "#1f3f99"] },
    { t: "AML Pipelines", go: "#p-etl", art: "pipes", c: ["#0e3b2e", "#eafff4", "#5fe0a8"] },
    { t: "Harbor", go: "#p-harbor", art: "magnifier", c: ["#12324a", "#e9f1f6", "#f2c14e"] },
    { t: "Spot the Shortcut", go: "#game", art: "joystick", c: ["#07120a", "#39ff6a", "#39ff6a"], game: true },
    { t: "SignScribe", go: "#p-sign", art: "abc", c: ["#e8894a", "#2a1306", "#2a1306"] },
    { t: "Résumé Studio", go: "#p-resume", art: "paper", c: ["#ede3cf", "#1d1a14", "#1f3f99"] },
    { t: "Leaderboard", go: "#p-bench", art: "trophy", c: ["#17120a", "#e3b94c", "#e3b94c"] },
    { t: "Paper Scoring", go: "#p-papers", art: "telescope", c: ["#0b1538", "#f3f0ff", "#9fb4ff"] },
    { t: "Catch the Hallucination", go: "#catch", art: "planet", c: ["#2a0a2e", "#ffe3ee", "#ff5c8a"], game: true },
    { t: "Agentic Chatbot", go: "#p-chat", art: "bubbles", c: ["#f2d33b", "#13321f", "#1f7a4d"] },
    { t: "Patient API", go: "#p-rbac", art: "key", c: ["#0f5c5c", "#e6fbf6", "#7fe3cf"] },
  ];
  const frame = (f) => f.photo
    ? `<button type="button" class="frame frame-photo" data-go="${f.go}" aria-label="Photo of Ritwik"><img src="assets/ritwik.jpg" alt="" loading="lazy" /><span>${esc(f.t)}</span></button>`
    : `<button type="button" class="frame" data-go="${f.go}" aria-label="${esc(f.t)}${f.game ? ", game" : ""}" style="--f-bg:${f.c[0]};--f-ink:${f.c[1]};--f-acc:${f.c[2]}">
        <span class="frame-art">${svg(f.art)}</span><span class="frame-t">${esc(f.t)}</span>${f.game ? '<em class="frame-tag">Game</em>' : ""}</button>`;
  const once = FRAMES.map(frame).join("");
  track.innerHTML = once + once.replace(/<button /g, '<button tabindex="-1" aria-hidden="true" ');
  track.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) goTo(b.dataset.go); });
  if (!animate) return null;
  const tw = gsap.to(track, { xPercent: -50, duration: 60, ease: "none", repeat: -1 });
  const film = track.parentElement;
  film.addEventListener("pointerenter", () => gsap.to(tw, { timeScale: 0.15, duration: 0.5 }));
  film.addEventListener("pointerleave", () => gsap.to(tw, { timeScale: 1, duration: 0.5 }));
  return tw;
})();
(() => {
  const t = $("[data-ticker]"); if (!t || !animate) return;
  t.innerHTML += t.innerHTML;
  const tw = gsap.to(t, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
  if (lenis) lenis.on("scroll", ({ velocity }) => {
    const k = 1 + Math.min(Math.abs(velocity) * 0.15, 5);
    gsap.to(tw, { timeScale: k, duration: 0.3, overwrite: true });
    if (filmTween) gsap.to(filmTween, { timeScale: k, duration: 0.3, overwrite: true });
  });
})();

if (animate) {
  const OUT = "expo.out";
  /* hero entrance: name rises, film slides in, stamp spins up */
  gsap.timeline({ delay: 0.1 })
    .from(".bn .mask > span", { yPercent: 105, duration: 1.3, ease: OUT, stagger: 0.14 }, 0)
    .from(".film", { xPercent: 30, opacity: 0, duration: 1.4, ease: OUT }, 0.25)
    .from(".hero-tag", { y: 20, opacity: 0, duration: 1, ease: "power3.out" }, 0.5)
    .from(".hero-foot > *", { y: 18, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.6)
    .from(".stamp", { scale: 0, rotate: -120, duration: 1.2, ease: "back.out(1.6)" }, 0.8)
    .from(".nav, .hud", { opacity: 0, duration: 1 }, 0.8);
  /* hero scroll-out: the two halves of the name slide apart */
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
    .to(".bn-1", { xPercent: -18, ease: "none" }, 0)
    .to(".bn-2", { xPercent: 18, ease: "none" }, 0)
    .to(".film", { yPercent: -40, ease: "none" }, 0);

  /* the photo: a tilted polaroid that opens out to the sea */
  const stage = $(".stage"), sea = $(".sea"), img = $(".sea img"), slot = $(".sea-slot");
  const box = () => { const s = slot.getBoundingClientRect(), st = stage.getBoundingClientRect(); return { left: s.left - st.left, top: s.top - st.top, width: s.width, height: s.height }; };
  gsap.set(sea, { right: "auto", bottom: "auto", ...box() });
  const seaText = $(".over-sea-text");
  seaText.innerHTML = seaText.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  const seaWords = $$(".w", seaText);
  const pb = () => Math.round(box().width * 0.045), pbb = () => Math.round(box().width * 0.16);
  gsap.timeline({ scrollTrigger: { trigger: ".opening", start: "top top", end: "+=200%", pin: ".stage", scrub: 1, invalidateOnRefresh: true } })
    .fromTo(sea,
      { left: () => box().left, top: () => box().top, width: () => box().width, height: () => box().height, borderRadius: 6, rotate: -4,
        borderTopWidth: pb, borderLeftWidth: pb, borderRightWidth: pb, borderBottomWidth: pbb },
      { left: 0, top: 0, width: () => stage.clientWidth, height: () => stage.clientHeight, borderRadius: 0, rotate: 0,
        borderTopWidth: 0, borderLeftWidth: 0, borderRightWidth: 0, borderBottomWidth: 0, ease: "power2.inOut", duration: 0.55 }, 0)
    .fromTo(img, { scale: 1.08, objectPosition: "50% 72%", filter: "blur(0px) brightness(1) saturate(1.3)" },
      { scale: 1, objectPosition: "50% 40%", filter: "blur(1.4px) brightness(0.85) saturate(1.35)", ease: "power2.inOut", duration: 0.55 }, 0)
    .to(".sea-note, .sea-word, .sea-intro .dd", { opacity: 0, y: -20, ease: "power2.in", duration: 0.2 }, 0)
    .to(".sea-shade", { opacity: 1, ease: "none", duration: 0.3 }, 0.32)
    .set(seaText, { visibility: "visible" }, 0.5)
    .fromTo(seaWords, { opacity: 0, y: 26 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.18, stagger: 0.012 }, 0.5)
    .to({}, { duration: 0.15 });

  // nav steps aside while reading down
  const nav = $(".nav"); let navHidden = false;
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (st) => {
    const hide = st.direction === 1 && st.scroll() > 160;
    if (hide === navHidden) return; navHidden = hide;
    gsap.to(nav, { yPercent: hide ? -110 : 0, duration: hide ? 0.35 : 0.5, ease: hide ? "power2.in" : "power3.out" });
  } });

  // projects: title rises, copy follows, the model wipes in from its side
  $$(".project").forEach((p) => {
    const flip = p.classList.contains("project-flip"), visual = $(".project-visual", p);
    gsap.timeline({ scrollTrigger: { trigger: p, start: "top 75%" } })
      .from($(".project-title .mask > span", p), { yPercent: 110, duration: 1.1, ease: OUT })
      .from($$(".project-copy > p, .facts li", p), { y: 14, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.2)
      .fromTo(visual, { clipPath: flip ? "inset(0% 100% 0% 0% round 18px)" : "inset(0% 0% 0% 100% round 18px)" },
        { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath" }, 0.05)
      .from($(".ui", visual), { scale: 1.05, duration: 1.3, ease: OUT }, 0.05);
  });

  $$(".game").forEach((g) => {
    gsap.from($$(".game-head > *", g), { y: 24, opacity: 0, duration: 0.9, ease: OUT, stagger: 0.1, scrollTrigger: { trigger: g, start: "top 75%" } });
    gsap.from($(".arcade", g), { y: 50, rotate: -1.5, opacity: 0, duration: 1.1, ease: OUT, scrollTrigger: { trigger: g, start: "top 70%" } });
  });
  ScrollTrigger.batch(".jobs li", { start: "top 88%", once: true, onEnter: (b) => gsap.from(b, { y: 22, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.07 }) });

  // contact rises like a curtain
  gsap.fromTo(".contact", { clipPath: "inset(8% 4% 0% 4% round 40px)" },
    { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 25%", scrub: true } });
  gsap.from(".contact-mail", { yPercent: 40, opacity: 0, duration: 1.2, ease: OUT, scrollTrigger: { trigger: ".contact", start: "top 55%" } });

  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}
