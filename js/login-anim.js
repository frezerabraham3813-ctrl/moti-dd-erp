// Moving background of the login page: modern blue wave, floating icons, side up/down slogans, and slow forward-moving delivery truck.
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

    // 1. Background animation layer (floating icons + road + slow forward truck)
    const layer = document.createElement("div");
    layer.className = "la";
    layer.setAttribute("aria-hidden", "true");

    const totalIcons = 12;
    let html = "";
    for (let i = 0; i < totalIcons; i++) {
      const icon = ICONS[i % ICONS.length];
      const left = (i * 8.2 + 4) % 92;
      const duration = 14 + (i % 5) * 2.5;
      const delay = -(i * 2.1);
      const size = 22 + (i % 4) * 5;
      html += `<span class="la-up" style="left:${left}%;font-size:${size}px;animation-duration:${duration}s;animation-delay:${delay}s">${icon}</span>`;
    }
    html += `<div class="la-road"></div><span class="la-truck">🚚</span>`;
    layer.innerHTML = html;
    host.prepend(layer);

    // 2. Left & Right side slogans (moving up and down)
    const leftEl = document.createElement("div");
    leftEl.className = "la-side-word left";
    leftEl.setAttribute("aria-hidden", "true");

    const rightEl = document.createElement("div");
    rightEl.className = "la-side-word right";
    rightEl.setAttribute("aria-hidden", "true");

    document.body.appendChild(leftEl);
    document.body.appendChild(rightEl);

    let index = 0;
    function showWords(animate) {
      const lang = getActiveLang();
      const list = MESSAGES[lang] || MESSAGES.am;
      const leftText = list[index % list.length];
      const rightText = list[(index + 1) % list.length];

      if (!animate) {
        leftEl.textContent = leftText;
        rightEl.textContent = rightText;
        return;
      }

      leftEl.classList.add("fade-out");
      rightEl.classList.add("fade-out");
      setTimeout(() => {
        leftEl.textContent = leftText;
        rightEl.textContent = rightText;
        leftEl.classList.remove("fade-out");
        rightEl.classList.remove("fade-out");
      }, 350);
    }

    showWords(false);
    setInterval(() => {
      index = (index + 2) % 4;
      showWords(true);
    }, 4000);

    // Update immediately when language dropdown changes
    const sel = document.getElementById("langSel");
    if (sel) {
      sel.addEventListener("change", () => {
        setTimeout(() => showWords(true), 40);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
