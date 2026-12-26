// Extra motion layer: cursor-follow glow, row/card spotlight, KPI tilt, count-up numbers, scroll bar, click ripple.
// Safe: it only sets CSS variables / adds decorative elements. Remove its <script> line in common.js to turn it off.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const start = () => {
    // Scroll progress bar
    const bar = document.createElement("div"); bar.className = "fx-bar"; document.body.appendChild(bar);
    const prog = () => { const h = document.documentElement; const m = h.scrollHeight - h.clientHeight; bar.style.transform = `scaleX(${m > 0 ? h.scrollTop / m : 0})`; };
    addEventListener("scroll", prog, { passive: true }); prog();

    // Click ripple on buttons (works for buttons added later too)
    document.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled || calm) return;
      const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, d = document.createElement("span");
      d.className = "fx-rip"; d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
      b.appendChild(d); setTimeout(() => d.remove(), 650);
    });

    // Count-up for dashboard numbers
    const run = el => {
      const m = /^(\d+)(%?)$/.exec(el.textContent.trim()); if (!m || el.dataset.cu === m[0] || calm) return;
      const end = +m[1], suf = m[2]; el.dataset.cu = m[0]; el.dataset.busy = "1"; const t0 = performance.now();
      const tick = t => { const k = Math.min(1, (t - t0) / 900), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
        el.textContent = v + suf; if (k < 1) requestAnimationFrame(tick); else delete el.dataset.busy; };
      requestAnimationFrame(tick);
    };
    const scan = () => document.querySelectorAll(".kpi .num").forEach(el => { if (!el.dataset.busy) run(el); });
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, characterData: true }); scan();

    if (!fine || calm) return;   // cursor effects only for mouse users

    // Soft glow that follows the cursor
    const glow = document.createElement("div"); glow.className = "fx-glow"; document.body.appendChild(glow);
    let gx = 0, gy = 0, tx = 0, ty = 0, on = false;
    const loop = () => { gx += (tx - gx) * .14; gy += (ty - gy) * .14; glow.style.transform = `translate(${gx}px,${gy}px)`; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    addEventListener("mousemove", e => { tx = e.clientX; ty = e.clientY; if (!on) { on = true; gx = tx; gy = ty; glow.classList.add("on"); } }, { passive: true });
    document.addEventListener("mouseleave", () => { on = false; glow.classList.remove("on"); });

    // Spotlight on cards/rows and tilt on KPI cards
    document.addEventListener("mousemove", e => {
      const el = e.target.closest(".card, .panel, .kpi, tbody tr"); if (!el) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
      if (el.classList.contains("kpi")) { el.style.setProperty("--ry", ((x / r.width - .5) * 14).toFixed(1) + "deg"); el.style.setProperty("--rx", ((.5 - y / r.height) * 12).toFixed(1) + "deg"); }
    }, { passive: true });
    document.addEventListener("mouseout", e => { const k = e.target.closest && e.target.closest(".kpi"); if (k && !k.contains(e.relatedTarget)) { k.style.setProperty("--rx", "0deg"); k.style.setProperty("--ry", "0deg"); } });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
