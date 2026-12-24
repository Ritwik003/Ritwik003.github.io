/* Hand-drawn doodle kit: authored SVG, one stroke weight, a shared "rough" filter so lines wobble like ink.
   Exposes window.Doodles = { svg(name), drawIn(el) } and wires up:
   stickers you can drag, a robot whose eyes follow you, gulls you can scatter, a pen to draw on the opening,
   and a mascot per project that draws itself in and talks when clicked. */
(() => {
  const P = (d, cls = "") => ({ d, cls });
  const LIB = {
    sparkle: { vb: "0 0 100 100", p: [P("M50 8 C53 38 62 47 92 50 C62 53 53 62 50 92 C47 62 38 53 8 50 C38 47 47 38 50 8 Z")] },
    star: { vb: "0 0 100 100", p: [P("M50 10 L61 38 L91 39 L67 57 L76 87 L50 70 L24 87 L33 57 L9 39 L39 38 Z")] },
    gull: { vb: "0 0 60 24", p: [P("M2 15 Q 16 2 30 14 Q 44 2 58 15")] },
    arrow: { vb: "0 0 200 80", p: [P("M6 62 C 50 12, 120 6, 180 40"), P("M162 24 L182 41 L158 50")] },
    squiggle: { vb: "0 0 200 20", p: [P("M2 10 q 10 -12 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 18 0")] },
    ring: { vb: "0 0 200 80", p: [P("M24 46 C 16 16, 168 4, 188 32 C 204 62, 64 84, 22 60 C 6 50, 30 20, 76 14")] },
    robot: { vb: "0 0 100 120", p: [
      P("M50 9 L50 22"), P("M50 5 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"),
      P("M24 24 H76 Q84 24 84 32 V58 Q84 66 76 66 H24 Q16 66 16 58 V32 Q16 24 24 24 Z", "fill"),
      P("M36 42 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0", "eye"), P("M64 42 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0", "eye"),
      P("M36 42 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", "pupil"), P("M64 42 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", "pupil"),
      P("M38 55 Q50 63 62 55"), P("M16 40 H10 V52 H16"), P("M84 40 H90 V52 H84"),
      P("M30 70 H70 Q76 70 76 76 V104 Q76 110 70 110 H30 Q24 110 24 104 V76 Q24 70 30 70 Z", "fill"),
      P("M44 82 H56 V93 H44 Z"), P("M24 80 Q10 88 12 100"), P("M76 80 Q92 74 94 60", "arm")] },
    magnifier: { vb: "0 0 100 100", p: [P("M42 42 m-27 0 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0", "fill"), P("M62 62 L88 88"), P("M30 43 L39 52 L56 32")] },
    telescope: { vb: "0 0 100 100", p: [P("M14 54 L66 24 L74 38 L22 68 Z", "fill"), P("M66 24 L73 20 L81 34 L74 38"), P("M44 54 L30 94"), P("M44 54 L58 94"), P("M44 54 L44 92"), P("M84 10 l2 5 l5 1 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -1 Z")] },
    paper: { vb: "0 0 100 100", p: [P("M22 10 H62 L78 26 V88 H22 Z", "fill"), P("M62 10 V26 H78"), P("M32 40 H66"), P("M32 52 H66"), P("M32 64 H54"), P("M58 96 L88 66 L95 73 L65 103 Z"), P("M58 96 L56 104 L65 103")] },
    trophy: { vb: "0 0 100 100", p: [P("M30 12 H70 V34 Q70 60 50 62 Q30 60 30 34 Z", "fill"), P("M30 20 Q14 20 16 34 Q18 46 32 46"), P("M70 20 Q86 20 84 34 Q82 46 68 46"), P("M50 62 V76"), P("M34 76 H66 V88 H34 Z"), P("M50 24 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 Z")] },
    bubbles: { vb: "0 0 100 100", p: [P("M10 20 Q10 10 20 10 H62 Q72 10 72 20 V44 Q72 54 62 54 H34 L22 66 L24 54 H20 Q10 54 10 44 Z", "fill"), P("M78 40 H86 Q94 40 94 48 V68 Q94 76 86 76 H82 L84 88 L72 76 H52 Q44 76 44 68 V62"), P("M29 32 h1", "dot"), P("M41 32 h1", "dot"), P("M53 32 h1", "dot")] },
    key: { vb: "0 0 100 100", p: [P("M30 50 m-17 0 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0", "fill"), P("M30 50 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0"), P("M47 50 H92"), P("M76 50 V63"), P("M86 50 V60")] },
    plane: { vb: "0 0 120 100", p: [P("M30 52 L112 16 L84 90 L70 62 Z", "fill"), P("M70 62 L112 16"), P("M4 80 q 10 -4 14 -12", "dash"), P("M10 94 q 14 -4 22 -18", "dash")] },
    envelope: { vb: "0 0 100 100", p: [P("M12 28 H88 V78 H12 Z", "fill"), P("M12 28 L50 58 L88 28"), P("M78 10 q 6 -6 12 0 q 6 -6 12 0", "flap")] },
    joystick: { vb: "0 0 100 100", p: [P("M18 70 H82 Q88 70 88 76 V88 H12 V76 Q12 70 18 70 Z", "fill"), P("M50 70 V32"), P("M50 24 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0", "fill"), P("M72 62 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0")] },
    planet: { vb: "0 0 100 100", p: [P("M50 50 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0", "fill"), P("M12 62 Q50 30 90 40 Q100 44 86 52 Q50 72 16 66 Q4 64 12 62"), P("M40 40 q 6 -4 12 -2")] },
    sun: { vb: "0 0 100 100", p: [P("M50 50 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0", "fill"), P("M50 8 V22"), P("M50 78 V92"), P("M8 50 H22"), P("M78 50 H92"), P("M20 20 L30 30"), P("M70 70 L80 80"), P("M80 20 L70 30"), P("M30 70 L20 80")] },
    abc: { vb: "0 0 100 100", p: [P("M10 72 L22 30 L34 72 M14 58 H30"), P("M44 30 V72 M44 30 H55 Q64 30 64 40 Q64 50 54 50 H44 M54 50 Q66 50 66 61 Q66 72 56 72 H44"), P("M94 38 Q88 29 80 31 Q71 35 71 51 Q71 67 80 71 Q88 73 94 65"), P("M50 12 l2 5 l5 1 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -1 Z")] },
    pencil: { vb: "0 0 100 100", p: [P("M20 80 L70 30 L80 40 L30 90 Z", "fill"), P("M20 80 L14 96 L30 90"), P("M64 36 L74 46")] },
    pipes: { vb: "0 0 100 100", p: [P("M22 30 V72 a28 9 0 0 0 56 0 V30", "fill"), P("M22 30 a28 9 0 1 0 56 0 a28 9 0 1 0 -56 0", "fill"), P("M22 51 a28 9 0 0 0 56 0"), P("M84 18 q 10 0 10 10 v 10"), P("M89 33 L94 39 L99 33"), P("M6 64 h 10"), P("M11 59 L16 64 L11 69")] },
    heart: { vb: "0 0 24 22", p: [P("M12 20 C 4 14, 1 10, 2 6 C 3 2, 9 1, 12 6 C 15 1, 21 2, 22 6 C 23 10, 20 14, 12 20 Z", "fill")] },
  };
  const NS = "http://www.w3.org/2000/svg";

  // shared wobble filter, once per page
  const defs = document.createElementNS(NS, "svg");
  defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.setAttribute("aria-hidden", "true");
  defs.style.position = "absolute";
  defs.innerHTML = `<filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>`;
  document.body.prepend(defs);

  function svg(name) {
    const d = LIB[name]; if (!d) return "";
    const stretch = name === "ring" ? ' preserveAspectRatio="none"' : "";
    return `<svg class="doodle doodle-${name}" viewBox="${d.vb}"${stretch} aria-hidden="true" focusable="false"><g filter="url(#rough)">${
      d.p.map((x) => `<path pathLength="1" class="${x.cls}" d="${x.d}"/>`).join("")}</g></svg>`;
  }
  // render every placeholder
  document.querySelectorAll("[data-doodle]").forEach((el) => el.insertAdjacentHTML("afterbegin", svg(el.dataset.doodle)));

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // draw-in when scrolled into view
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } }), { threshold: 0.3 });
  document.querySelectorAll(".doodle").forEach((d) => io.observe(d));

  /* ---------- stickers: drag them anywhere ---------- */
  document.querySelectorAll("[data-drag]").forEach((el) => {
    let sx = 0, sy = 0, x = 0, y = 0, dragging = false, moved = 0;
    el.addEventListener("pointerdown", (e) => {
      dragging = true; moved = 0; el.setPointerCapture(e.pointerId);
      sx = e.clientX - x; sy = e.clientY - y; el.classList.add("lifted");
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nx = e.clientX - sx, ny = e.clientY - sy;
      moved += Math.abs(nx - x) + Math.abs(ny - y); x = nx; y = ny;
      el.style.setProperty("--dx", x + "px"); el.style.setProperty("--dy", y + "px");
      el.style.setProperty("--tilt", Math.max(-14, Math.min(14, (e.movementX || 0) * 1.2)) + "deg");
    });
    const end = () => {
      if (!dragging) return; dragging = false; el.classList.remove("lifted"); el.style.setProperty("--tilt", "0deg");
      if (moved > 40) window.dispatchEvent(new CustomEvent("doodle:sticker"));
    };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  });

  /* ---------- robot: eyes follow, blinks, talks ---------- */
  const robot = document.querySelector(".robot");
  if (robot) {
    const bubble = robot.querySelector(".robot-says");
    const LINES = [
      "Hi! Nine tapes and two games are down there.",
      "Press / and I'll take you anywhere.",
      "Psst: there are twelve things to find.",
      "Try the pen. Draw on this page, it fades.",
      "Those gulls on the photo? Click them.",
      "Scroll down and the photo opens up.",
    ];
    let li = 0;
    robot.addEventListener("click", () => {
      li = (li + 1) % LINES.length; bubble.textContent = LINES[li];
      robot.classList.remove("hop"); void robot.offsetWidth; robot.classList.add("hop");
    });
    const pupils = robot.querySelectorAll(".pupil");
    if (fine && !reduce) addEventListener("pointermove", (e) => {
      const r = robot.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx), k = Math.min(1, Math.hypot(e.clientX - cx, e.clientY - cy) / 300);
      pupils.forEach((p) => (p.style.transform = `translate(${Math.cos(a) * 3.2 * k}px, ${Math.sin(a) * 3.2 * k}px)`));
    }, { passive: true });
    if (!reduce) setInterval(() => { robot.classList.add("blink"); setTimeout(() => robot.classList.remove("blink"), 160); }, 3800);
  }

  /* ---------- gulls over the sea: click to scatter ---------- */
  let scattered = 0;
  document.querySelectorAll(".gull").forEach((g) => {
    g.addEventListener("click", () => {
      if (g.classList.contains("flee")) return;
      g.classList.add("flee"); scattered++;
      if (scattered === 3) window.dispatchEvent(new CustomEvent("doodle:gulls"));
      setTimeout(() => g.classList.remove("flee"), 5200);
    });
  });

  /* ---------- the pen: draw on the opening, strokes fade ---------- */
  const canvas = document.querySelector(".scribble"), penBtn = document.querySelector("[data-pen]");
  if (canvas && penBtn) {
    const ctx = canvas.getContext("2d"); let on = false, strokes = [], cur = null, raf = 0;
    const size = () => { const r = canvas.getBoundingClientRect(), d = devicePixelRatio || 1; canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener("resize", size);
    const colour = () => getComputedStyle(canvas).getPropertyValue("--accent").trim() || "#1f3f99";
    const LIFE = 6000;
    function frame(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes = strokes.filter((s) => s === cur || now - s.t < LIFE);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = colour();
      for (const s of strokes) {
        const age = s === cur ? 0 : (now - s.t) / LIFE;
        ctx.globalAlpha = Math.max(0, 1 - age * age); ctx.lineWidth = 3.2;
        ctx.beginPath(); s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = strokes.length ? requestAnimationFrame(frame) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener("pointerdown", (e) => { if (!on) return; canvas.setPointerCapture(e.pointerId); cur = { pts: [pos(e)], t: performance.now() }; strokes.push(cur); kick(); });
    canvas.addEventListener("pointermove", (e) => { if (cur) { cur.pts.push(pos(e)); kick(); } });
    const up = () => { if (cur) { cur.t = performance.now(); if (cur.pts.length > 12) window.dispatchEvent(new CustomEvent("doodle:drew")); cur = null; } };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    const set = (v) => {
      on = v; document.documentElement.classList.toggle("drawing", on);
      penBtn.setAttribute("aria-pressed", String(on));
      penBtn.querySelector("span").textContent = on ? "Done drawing" : "Draw on this page";
      window.dispatchEvent(new CustomEvent(on ? "doodle:pen-on" : "doodle:pen-off"));
    };
    penBtn.addEventListener("click", () => set(!on));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && on) set(false); });
  }

  /* ---------- mascots: talk when clicked ---------- */
  document.querySelectorAll(".mascot").forEach((m) => {
    const say = m.querySelector(".mascot-says");
    m.addEventListener("click", () => {
      m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop");
      m.classList.toggle("talking");
      m.setAttribute("aria-expanded", String(m.classList.contains("talking")));
    });
  });

  /* ---------- hero doodles drift away from the cursor ---------- */
  const layer = document.querySelector(".hero-doodles");
  if (layer && fine && !reduce) {
    const items = [...layer.querySelectorAll("[data-depth]")];
    addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      items.forEach((it) => { const k = +it.dataset.depth; it.style.setProperty("--px", (-nx * k) + "px"); it.style.setProperty("--py", (-ny * k) + "px"); });
    }, { passive: true });
  }

  window.Doodles = { svg };
})();
