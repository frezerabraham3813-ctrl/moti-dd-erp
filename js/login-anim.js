// Moving background of the login page: modern blue wave, floating icons, rotating slogans, and delivery truck.
(() => {
  const MESSAGES = {
    am: [
      "አስተማማኝ አገልግሎት",
      "ፈጣን መፍትሄ",
      "በቡድን እንሰራለን",
      "ደንበኛ ይቅደም"
    ],
    en: [
      "Reliable Service",
      "Fast Solutions",
      "One Team",
      "Customers First"
    ]
  };

  const ICONS = ["🔧", "💳", "🏦", "⚙️"];

  function getActiveLang() {
    const sel = document.getElementById("langSel");
    if (sel && sel.value) {
      return sel.value.toLowerCase().startsWith("en") ? "en" : "am";
    }
    if (typeof getLang === "function") {
      return String(getLang()).toLowerCase().startsWith("en") ? "en" : "am";
    }
    return "am";
  }

  function init() {
    const host = document.querySelector(".login-bg") || document.body;
    if (document.querySelector(".la")) return;

    // 1. Background animation layer (floating icons + road + truck)
    const layer = document.createElement("div");
    layer.className = "la";
    layer.setAttribute("aria-hidden", "true");

    const totalIcons = 12;
    let html = "";
    for (let i = 0; i < totalIcons; i++) {
      const icon = ICONS[i % ICONS.length];
      const left = (i * 8.2 + 4) % 92;
      const duration = 12 + (i % 5) * 2.5;
      const delay = -(i * 2.1);
      const size = 22 + (i % 4) * 5;
      html += `<span class="la-up" style="left:${left}%;font-size:${size}px;animation-duration:${duration}s;animation-delay:${delay}s">${icon}</span>`;
    }
    html += `<div class="la-road"></div><span class="la-truck">🚚</span>`;
    layer.innerHTML = html;
    host.prepend(layer);

    // 2. Top rotating slogan pill (separate element with high z-index)
    const wrap = document.createElement("div");
    wrap.className = "la-word-wrap";
    wrap.setAttribute("aria-hidden", "true");
    const el = document.createElement("p");
    el.className = "la-word";
    wrap.appendChild(el);
    document.body.appendChild(wrap);

    let index = 0;
    function showWord(animate) {
      const lang = getActiveLang();
      const list = MESSAGES[lang] || MESSAGES.am;
      const text = list[index % list.length];
      if (!animate) {
        el.textContent = text;
        return;
      }
      el.classList.add("fade-out");
      setTimeout(() => {
        el.textContent = text;
        el.classList.remove("fade-out");
      }, 350);
    }

    showWord(false);
    setInterval(() => {
      index = (index + 1) % 4;
      showWord(true);
    }, 4000);

    // Update immediately when language dropdown changes
    const sel = document.getElementById("langSel");
    if (sel) {
      sel.addEventListener("change", () => {
        setTimeout(() => showWord(true), 40);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
