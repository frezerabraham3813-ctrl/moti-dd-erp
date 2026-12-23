// Words used by the header on every page (some pages don't load i18n-round1.js)
Object.assign(TEXT.en, { n_user_login: "{name} logged in.", online: "Online", onlineNow: "Online now: {n}",
  onlineSince: "since {time}", noOnline: "No one else is online right now.", you: "you" });
Object.assign(TEXT.am, { n_user_login: "{name} ገብቷል (login አድርጓል)።", online: "ኦንላይን", onlineNow: "አሁን ኦንላይን ያሉ፦ {n}",
  onlineSince: "ከ{time} ጀምሮ", noOnline: "አሁን ሌላ ኦንላይን ያለ ሰው የለም።", you: "እርስዎ" });

TEXT.en.n_badge_thanks = "{name} says thank you for the badge: {badges}";
TEXT.am.n_badge_thanks = "{name} ለተሰጠው ባጅ አመሰግናለሁ ብሏል፦ {badges}";

// Shared helpers used by every page: database connection, login check, header, notifications bell.
// Round-3 words, the machine drawings and the modern look are loaded here, so every page gets them.
if (!window.__r1) document.write('<script src="js/i18n-round1.js"><\/script>');
if (!window.__r3) document.write('<script src="js/i18n-round3.js"><\/script>');
if (!window.__ui) document.write('<script src="js/i18n-ui.js"><\/script>');
if (typeof ART === "undefined") document.write('<script src="js/art.js"><\/script>');
document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="css/modern.css">');
document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="css/fx.css">');   // extra look & motion
{ const fx = document.createElement("script"); fx.src = "js/fx.js"; fx.defer = true; document.head.appendChild(fx); }
{ const bg = document.createElement("script"); bg.src = "js/badges.js"; document.head.appendChild(bg); }   // employee badges

// Light / dark look: saved in this browser; "auto" follows the phone
const THEME = {
  get: () => localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  apply() {
    const d = this.get(); document.documentElement.dataset.theme = d;
    const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = d === "dark" ? "#0f1722" : "#3a68a3";
    if (window.Chart) { Chart.defaults.color = d === "dark" ? "#cbd5e1" : "#475569"; Chart.defaults.borderColor = d === "dark" ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.1)"; }
  },
  set(v) { v === "auto" ? localStorage.removeItem("theme") : localStorage.setItem("theme", v); location.reload(); },
};
THEME.apply();

const db = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);

function toEmail(username) { return username.trim().toLowerCase() + "@" + CONFIG.EMAIL_DOMAIN; }

// Stops text from being run as HTML (security). Use esc() on any user-entered text you display.
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Roles: engineer (works), manager (full control), admin (view only: watches everything)
const isManager = p => p.role === "manager";
const canView = p => p.role === "manager" || p.role === "admin";

// Call at the top of each page. Returns { session, profile } or sends the user to the login page.
async function requireLogin(managerOnly = false) {
  const { data: { session } } = await db.auth.getSession();
  if (!session) { location.href = "index.html"; return null; }
  const { data: profile } = await db.from("profiles").select("*").eq("id", session.user.id).single();
  if (!profile || !profile.active) { await db.auth.signOut(); location.href = "index.html"; return null; }
  if (managerOnly && profile.role !== "manager") { location.href = "dashboard.html"; return null; }
  return { session, profile };
}

// Numbers that count up (dashboard)
function countUp(el, to, ms = 900) {
  const start = performance.now();
  const step = now => {
    const k = Math.min(1, (now - start) / ms);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString();
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Small message that pops up for a few seconds (used for new notifications)
function toast(text) {
  let box = document.getElementById("toasts");
  if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 7000);
}

// Round picture with the photo, or the first letter of the name when there is no photo
function avatar(p, size = "") {
  return p.photo ? `<img class="avatar ${size}" src="${esc(p.photo)}" alt="">` : `<span class="avatar ${size}">${esc((p.full_name || "?").trim().charAt(0).toUpperCase())}</span>`;
}

// Which machine drawing and which title each page shows in its banner
const HERO = { "dashboard.html": ["atm", "dashboard"], "shipments.html": ["part", "shipments"], "spare.html": ["part", "spareNav"],
  "attendance.html": ["itm", "attendance"], "users.html": ["atm", "users"],
  "performance.html": ["atm", "performance"], "analysis.html": ["part", "analysis"], "profile.html": ["itm", "profile"] };

// Top bar with menu, notifications, language switch and logout. Needs <header id="header"></header> in the page.
// Paid (reported) shipments are hidden from the view-only admin everywhere
function hidePaid(q) { return CUR && CUR.role === "admin" ? q.eq("reported", false) : q; }

// A person's name that opens their profile. Managers/admins: anyone. Engineers: only themselves.
let CUR = null;
function personLink(id, name) {
  const n = esc(name || "");
  if (!id || !CUR || !(canView(CUR) || id === CUR.id)) return n;
  return `<a class="person" href="profile.html?id=${encodeURIComponent(id)}">${n}</a>`;
}

function renderHeader(profile) {
  CUR = profile;
  const links = [["dashboard.html", "dashboard"], ["shipments.html", "shipments"], ["spare.html", "spareNav"], ["attendance.html", "attendance"], ["performance.html", "performance"], ["team_hub.html", "Team Hub"]];
  if (canView(profile)) links.push(["analysis.html", "analysis"]);
  if (isManager(profile)) links.push(["users.html", "users"]);
  const page = location.pathname.split("/").pop() || "index.html";
  const hero = HERO[page];
  document.getElementById("header").innerHTML = `
    <div class="bar">
      <img src="img/logo-small.jpg" alt="Moti">
      <b>${t("appName")}</b>
      <a class="who" href="profile.html">${avatar(profile)}<span>${esc(profile.full_name)}${profile.role === "admin" ? ` <span class="role-pill">${t("admin")}</span>` : ""}</span></a>
      ${canView(profile) ? `<button id="onlineBtn" class="secondary" aria-label="${esc(t("online"))}">🟢<span id="onlineN"></span></button>` : ""}
      <button id="bellBtn" class="secondary" aria-label="${esc(t("notifications"))}">🔔<span id="bellN"></span></button>
      <button id="moreBtn" class="secondary" aria-label="${esc(t("more"))}" aria-expanded="false">⋯</button>
      <div class="bar-extra" id="barExtra">
        <button id="themeBtn" class="secondary" aria-label="${esc(t("theme"))}">${THEME.get() === "dark" ? "☀️" : "🌙"}</button>
        <select id="langSel" aria-label="Language"><option value="en">English</option><option value="am">አማርኛ</option></select>
        <button id="logoutBtn" class="secondary">${t("logout")}</button>
      </div>
    </div>
    <div id="notePanel" class="panel" hidden></div>
    <div id="onlinePanel" class="panel" hidden></div>
    <nav>${links.map(([h, k]) => `<a href="${h}" class="${h === page ? "active" : ""}">${t(k)}</a>`).join("")}</nav>
    ${hero && typeof ART !== "undefined" ? `<div class="hero"><div><h1>${t(hero[1])}</h1><p>${t("loginSub")}</p></div><div class="art">${ART[hero[0]]()}</div></div>` : ""}`;
  const sel = document.getElementById("langSel");
  sel.value = getLang();
  sel.onchange = () => setLang(sel.value);
  document.getElementById("logoutBtn").onclick = async () => {
    // Always finish the logout, even if the network call fails: clear the saved session locally too.
    try { await db.auth.signOut({ scope: "local" }); } catch (_) {}
    try { Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (_) {}
    location.replace("index.html?out=1");
  };
  document.getElementById("bellBtn").onclick = () => { document.getElementById("onlinePanel").hidden = true; toggleBell(); };
  if (canView(profile)) document.getElementById("onlineBtn").onclick = toggleOnline;
  startPresence(profile);
  document.getElementById("themeBtn").onclick = () => THEME.set(THEME.get() === "dark" ? "light" : "dark");
  document.getElementById("notePanel").onclick = onNoteClick;
  // Phone: theme / language / logout live behind the ⋯ button
  const more = document.getElementById("moreBtn"), bar = more.closest(".bar");
  more.onclick = () => { const o = bar.classList.toggle("open"); more.setAttribute("aria-expanded", o); };
  // Phone: scroll the menu so the open page is visible
  const act = document.querySelector("nav a.active"); if (act) act.scrollIntoView({ block: "nearest", inline: "center" });
  // Marks holidays / absent / late for everyone, then loads the messages
  db.rpc("sync_attendance").then(refreshBell, refreshBell);
  setInterval(refreshBell, 30000);   // new messages (spare-part answers, "received") pop up without reloading
}

// ----- Notifications (late, absent, leave, shipments, spare parts) - can be deleted after reading -----
let NOTES = [], SEEN = null;
// {name} also works when the database saved the person as full_name or username (e.g. the login message)
const noteText = n => { const d = n.data || {};
  return t("n_" + n.kind, { sender: "", note: "", name: d.name ?? d.full_name ?? d.username ?? "", ...d }); };
async function refreshBell() {
  const { data } = await db.from("notifications").select("*").order("created_at", { ascending: false }).limit(30);
  NOTES = data || [];
  // After the first load, every new unread message also pops up as a toast
  if (SEEN) NOTES.filter(n => !n.read && !SEEN.has(n.id)).slice(0, 3).forEach(n => toast(noteText(n)));
  SEEN = new Set(NOTES.map(n => n.id));
  updateBellCount();
}
function updateBellCount() {
  const el = document.getElementById("bellN");
  if (el) { const n = NOTES.filter(x => !x.read).length; el.textContent = n ? " " + n : ""; }
}
function drawNotes() {
  const p = document.getElementById("notePanel");
  const when = x => new Date(x).toLocaleString(getLang() === "am" ? "am-ET" : "en-GB");
  p.innerHTML = NOTES.length
    ? `<div class="panel-head"><button class="secondary" data-del="all">${t("clearAll")}</button></div>` +
      NOTES.map(n => `<div class="note-item${n.read ? "" : " unread"}"><div class="txt">${esc(noteText(n))}<small>${esc(when(n.created_at))}</small></div>
        <button class="secondary" data-del="${n.id}" aria-label="${esc(t("deleteNote"))}">✕</button></div>`).join("")
    : `<div class="note-item">${t("noNotes")}</div>`;
}
async function toggleBell() {
  const p = document.getElementById("notePanel");
  if (!p.hidden) { p.hidden = true; return; }
  drawNotes(); p.hidden = false;
  if (NOTES.some(x => !x.read)) {
    await db.from("notifications").update({ read: true }).eq("read", false);
    NOTES.forEach(n => (n.read = true)); updateBellCount();
  }
}
async function onNoteClick(e) {
  const b = e.target.closest("button[data-del]");
  if (!b) return;
  if (b.dataset.del === "all") { await db.from("notifications").delete().in("id", NOTES.map(n => n.id)); NOTES = []; }
  else { await db.from("notifications").delete().eq("id", b.dataset.del); NOTES = NOTES.filter(n => n.id !== b.dataset.del); }
  drawNotes(); updateBellCount();
}


// ----- Who is online now (Supabase Realtime Presence, no database table needed) -----
// Every logged-in page says "I'm here"; when the tab closes or the phone goes offline, the person disappears.
// Only the manager and admin see the 🟢 list.
let ONLINE = [];
function startPresence(profile) {
  const ch = db.channel("online-users", { config: { presence: { key: profile.id } } });
  ch.on("presence", { event: "sync" }, () => {
    const state = ch.presenceState();
    ONLINE = Object.entries(state).map(([id, metas]) => ({
      id, name: metas[0]?.name || "",
      since: metas.map(m => m.since).sort()[0],   // several tabs open: the earliest one
    })).sort((a, b) => a.name.localeCompare(b.name));
    const n = document.getElementById("onlineN");
    if (n) n.textContent = " " + ONLINE.length;
    const p = document.getElementById("onlinePanel");
    if (p && !p.hidden) drawOnline();
  });
  ch.subscribe(async status => {
    if (status === "SUBSCRIBED") await ch.track({ name: profile.full_name, since: new Date().toISOString() });
  });
}
function drawOnline() {
  const p = document.getElementById("onlinePanel");
  const time = x => new Date(x).toLocaleTimeString(getLang() === "am" ? "am-ET" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  const others = ONLINE.filter(o => o.id !== CUR.id);
  p.innerHTML = `<div class="panel-head" style="text-align:left"><b>${esc(t("onlineNow", { n: ONLINE.length }))}</b></div>` +
    ONLINE.map(o => `<div class="note-item"><div class="txt">🟢 ${personLink(o.id, o.name)}${o.id === CUR.id ? ` <small style="display:inline">(${esc(t("you"))})</small>` : ""}
      <small>${esc(t("onlineSince", { time: time(o.since) }))}</small></div></div>`).join("") +
    (others.length ? "" : `<div class="note-item">${esc(t("noOnline"))}</div>`);
}
function toggleOnline() {
  const p = document.getElementById("onlinePanel");
  document.getElementById("notePanel").hidden = true;
  if (!p.hidden) { p.hidden = true; return; }
  drawOnline(); p.hidden = false;
}

// Performance rating levels (same on Performance, Profile and Team Hub). The score is rounded, as it is shown.
function scoreGrade(s) {
  const n = Math.round(s);
  const [key, cls, icon] = n >= 100 ? ["excellent", "excellent", "🟢"] : n >= 95 ? ["vgood", "vgood", "🔵"]
    : n >= 90 ? ["good", "good", "🟡"] : n >= 83 ? ["below", "below", "🟠"] : ["bad", "bad", "🔴"];
  return { key, cls, icon };
}


// Security: sign out automatically after 20 minutes without activity (also checks after the computer wakes up)
(() => {
  const IDLE_MINUTES = 20, KEY = "moti_last_active";
  if (/(^|\/)(index\.html)?$/.test(location.pathname)) return;   // not on the login page
  const touch = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
  const check = async () => {
    let last = Number(localStorage.getItem(KEY)) || Date.now();
    if (Date.now() - last > IDLE_MINUTES * 60000) { try { await db.auth.signOut(); } catch (e) {} location.href = "index.html"; }
  };
  let t = 0; const throttled = () => { const n = Date.now(); if (n - t > 15000) { t = n; touch(); } };
  ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach(ev => addEventListener(ev, throttled, { passive: true }));
  touch(); setInterval(check, 30000); document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
})();
