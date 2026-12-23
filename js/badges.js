// Badges: shown on Dashboard and Profile, with a celebration when a new one is earned.
(() => {
  const page = location.pathname.split("/").pop();
  if (!["dashboard.html", "profile.html"].includes(page)) return;
  // key: [icon, colour, name, English rule, Amharic rule]
  const B = {
    top: ["🏆", "#e0a100", "Top Performer", "Monthly score 96% or higher", "በወሩ ከ96% በላይ የሥራ አፈጻጸም"],
    punctual: ["⏰", "#f07c1b", "Punctuality Hero", "Not late a single day in the month", "በወሩ አንድም ቀን ያላረፈደ"],
    reliable: ["💎", "#2383d6", "Reliability Star", "No absence without permission", "ያለ ፈቃድ አንድም ቀን ያልቀረ"],
    speed: ["⚡", "#c98a00", "Speed Solver", "Solved technical problems fast and well", "የቴክኒክ ችግሮችን በፍጥነትና በጥራት የፈታ"],
    team: ["🤝", "#d9731a", "Teamwork Hero", "Helped colleagues and the team", "ባልደረቦቹን የረዳ፤ ለቡድን ሥራ አስተዋጽኦ ያደረገ"],
    tech: ["🛠️", "#55606e", "Technical Expert", "Solved hard ATM and technical problems", "ከባድ የATM እና የቴክኒክ ችግሮችን በብቃት የፈታ"],
    customer: ["⭐", "#1f5fa8", "Customer Satisfaction Star", "Very good feedback from bank customers", "ከባንክ ደንበኞች በጣም ጥሩ አስተያየት ያገኘ"],
    improved: ["🚀", "#7a4fd6", "Most Improved", "Biggest improvement over the month before", "ካለፈው ወር ትልቅ የአፈጻጸም መሻሻል ያሳየ"],
    target: ["🎯", "#c0392b", "Target Master", "Reached 100% of the monthly goal", "ወርሃዊ የሥራ ግቡን 100% ያሳካ"],
    eom: ["👑", "#a67c00", "Employee of the Month", "Best overall result of the month", "የወሩ ከፍተኛ አጠቃላይ ውጤት ያስመዘገበ"],
  };
  const L = (en, am) => getLang() === "am" ? am : en;
  const medal = k => `<span class="medal" style="--c:${B[k][1]}">${B[k][0]}</span>`;
  const month = d => new Date(d + "T12:00:00Z").toLocaleDateString(getLang() === "am" ? "am-ET" : "en-GB", { month: "long", year: "numeric" });

  document.head.insertAdjacentHTML("beforeend", `<style>
  .bgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px;text-align:center}
  .bgrid small{display:block;opacity:.75}.bgrid b{display:block;margin-top:6px}
  .medal{display:inline-grid;place-items:center;width:72px;height:72px;border-radius:50%;font-size:2rem;border:4px double #fff;background:var(--c);box-shadow:0 0 0 3px var(--c)}
  .locked .medal{filter:grayscale(1);opacity:.35}
  .bpop{position:fixed;inset:0;z-index:999;display:grid;place-items:center;padding:20px;background:rgba(10,20,35,.75)}
  .bpop>div{background:#fff;color:#14263d;border-radius:20px;padding:28px;max-width:340px;width:100%;max-height:85vh;overflow:auto;text-align:center}
  .bpop .medal{margin:8px;animation:pop .7s cubic-bezier(.2,1.6,.4,1) both}
  @keyframes pop{from{transform:scale(0) rotate(-120deg)}}
  @media(prefers-reduced-motion:reduce){.bpop .medal{animation:none}}</style>`);

  async function start() {
    const me = CUR, other = page === "profile.html" && canView(me) && new URLSearchParams(location.search).get("id");
    const who = other || me.id;
    const card = document.createElement("section"); card.className = "card";
    document.querySelector("main").appendChild(card);
    await db.rpc("sync_badges");

    async function draw() {
      const { data, error } = await db.from("employee_badges").select("*").eq("user_id", who).order("month", { ascending: false });
      if (error) { card.innerHTML = `<p class="muted">${L("Badges need 07_badges.sql to be run in Supabase.", "ባጆች እንዲሰሩ 07_badges.sql በSupabase ውስጥ ይሂድ።")}</p>`; return; }
      // "Latest" = last month and this month; everything older is history
      const now = new Date(), from = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 1, 1)).toISOString().slice(0, 10);
      const recent = data.filter(r => r.month >= from), old = data.filter(r => r.month < from);
      const rows = list => list.map(r => `<p>${B[r.badge][0]} <b>${B[r.badge][2]}</b>, ${esc(month(r.month))}${r.note ? `<br><small>${esc(r.note)}</small>` : ""}${isManager(me) ? ` <button class="secondary" data-edit="${r.id}">${L("Edit", "አስተካክል")}</button> <button class="secondary" data-del="${r.id}">${L("Remove", "ሰርዝ")}</button>` : ""}</p>`).join("");
      card.innerHTML = `<h2>${L("Latest badges", "የቅርብ ጊዜ ባጆች")}</h2><div class="bgrid">${Object.keys(B).map(k => {
        const got = recent.filter(r => r.badge === k);
        return `<div class="${got.length ? "" : "locked"}">${medal(k)}<b>${B[k][2]}</b><small>${got.length ? esc(month(got[0].month)) : L(B[k][3], B[k][4])}</small></div>`;
      }).join("")}</div>${rows(recent)}
        <details><summary>${L("History", "ታሪክ")} (${old.length})</summary>${rows(old) || `<p class="muted">${L("No older badges yet.", "የቆየ ባጅ ገና የለም።")}</p>`}</details>`;
      if (canView(me) && who === me.id) {
        const [a, p] = await Promise.all([
          db.from("employee_badges").select("*").order("month", { ascending: false }),
          db.from("profiles").select("id, full_name").eq("role", "engineer").eq("active", true).order("full_name")]);
        if (a.error || p.error) return toast((a.error || p.error).message);
        data.splice(0, data.length, ...a.data);   // so Edit finds any engineer's badge
        card.innerHTML = `<h2>${L("Engineers' badges", "የኢንጂነሮች ባጆች")}</h2>` + p.data.map(u => {
          const got = a.data.filter(r => r.user_id === u.id);
          return `<details><summary><b>${esc(u.full_name)}</b> (${got.length}) ${got.map(r => B[r.badge][0]).join("")}</summary>${rows(got) || `<p class="muted">${L("No badges yet.", "ባጅ ገና የለም።")}</p>`}</details>`;
        }).join("");
      }
      card.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => {
        const r = data.find(x => x.id === b.dataset.edit), box = b.closest("p");
        box.innerHTML = `<select>${Object.keys(B).map(k => `<option value="${k}"${k === r.badge ? " selected" : ""}>${B[k][0]} ${B[k][2]}</option>`).join("")}</select>
          <input type="month" value="${r.month.slice(0, 7)}"><input maxlength="200" value="${esc(r.note)}" placeholder="${L("Reason", "ምክንያት")}">
          <button>${L("Save", "አስቀምጥ")}</button> <button class="secondary">${L("Cancel", "ተው")}</button>`;
        const [kind, mon, note] = box.querySelectorAll("select, input"), [save, cancel] = box.querySelectorAll("button");
        cancel.onclick = draw;
        save.onclick = async () => {
          if (!mon.value || !note.value.trim()) return toast(L("Month and reason are required", "ወርና ምክንያት ያስፈልጋል"));
          // auto: false, so "Recalculate" does not throw away the manager's correction
          const { data: done, error } = await db.from("employee_badges").update({ badge: kind.value, month: mon.value + "-01", note: note.value.trim(), auto: false }).eq("id", r.id).select();
          if (error) return toast(error.message);
          if (!done.length) return toast(L("Not saved. Run 08_badges_edit.sql.", "አልተቀመጠም። 08_badges_edit.sql ያሂዱ።"));
          toast(L("Saved", "ተቀምጧል")); draw();
        };
      });
      card.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
        if (!confirm(L("Remove this badge?", "ይህ ባጅ ይሰረዝ?"))) return;
        const { error } = await db.from("employee_badges").delete().eq("id", b.dataset.del);
        if (error) return toast(error.message);
        draw();
      });
      if (isManager(me)) await managerTools();
      const fresh = me.role === "engineer" && who === me.id ? data.filter(r => !r.seen) : [];
      if (fresh.length) celebrate(fresh);
    }

    async function managerTools() {
      const { data: people } = await db.from("profiles").select("id, full_name").eq("role", "engineer").eq("active", true).order("full_name");
      card.insertAdjacentHTML("beforeend", `<h3>${L("Give a badge", "ባጅ ስጥ")}</h3>
        <select id="bWho">${(people || []).map(p => `<option value="${p.id}"${p.id === who ? " selected" : ""}>${esc(p.full_name)}</option>`).join("")}</select>
        <select id="bKind">${Object.keys(B).map(k => `<option value="${k}">${B[k][0]} ${B[k][2]}</option>`).join("")}</select>
        <input id="bMonth" type="month" value="${new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth() - 1, 1)).toISOString().slice(0, 7)}">
        <input id="bNote" maxlength="200" placeholder="${L("Reason (required)", "ምክንያት (ግዴታ)")}">
        <p><button id="bGive">${L("Give badge", "ባጁን ስጥ")}</button> <button id="bCalc" class="secondary">${L("Recalculate last month", "ያለፈውን ወር እንደገና አስላ")}</button></p>`);
      const run = async (fn, args) => {
        const { error } = await db.rpc(fn, args);
        if (error) return toast(error.message);
        toast(L("Saved", "ተቀምጧል")); draw();
      };
      const scores = async () => {
        const { data: sc, error } = await db.rpc("month_scores", { p_month: card.querySelector("#bMonth").value + "-01" });
        if (error) return toast(error.message);
        card.querySelectorAll("#bWho option").forEach(o => {
          const x = sc.find(r => r.user_id === o.value), p = people.find(u => u.id === o.value);
          o.textContent = p.full_name + " (" + (x && x.days > 0 ? Math.round(x.score) + "%" : L("no data", "መረጃ የለም")) + ")";
        });
      };
      card.querySelector("#bMonth").onchange = scores; scores();
      card.querySelector("#bGive").onclick = () => run("award_badge", { p_user: card.querySelector("#bWho").value, p_badge: card.querySelector("#bKind").value, p_month: card.querySelector("#bMonth").value + "-01", p_note: card.querySelector("#bNote").value });
      card.querySelector("#bCalc").onclick = () => run("sync_badges", { p_force: true });
    }

    function celebrate(list) {
      if (document.querySelector(".bpop")) return;
      const el = document.createElement("div"); el.className = "bpop";
      el.innerHTML = `<div role="dialog" aria-modal="true"><h2>🎉 ${L("Congratulations!", "እንኳን ደስ አለዎት!")}</h2>${list.map(r => `<p>${medal(r.badge)}<br><b>${B[r.badge][2]}</b><br><small>${esc(month(r.month))}${r.note ? "<br>" + esc(r.note) : ""}</small></p>`).join("")}<button>${L("Thank you", "አመሰግናለሁ")}</button></div>`;
      document.body.appendChild(el);
      const b = el.querySelector("button"); b.focus();
      b.onclick = async () => { el.remove(); const { error } = await db.rpc("mark_badges_seen"); if (error) toast(error.message); };
    }
    draw();
  }
  const wait = setInterval(() => { if (CUR) { clearInterval(wait); start(); } }, 200);
})();
