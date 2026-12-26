// Manager only (users.html): delete past records between two dates. An Excel backup is downloaded first.
(() => {
  const am = getLang() === "am";
  const L = (en, a) => (am ? a : en);
  const TYPES = {
    attendance: L("Attendance", "ክትትል (attendance)"),
    shipments: L("Shipments (paid and unpaid)", "እቃዎች (የተከፈሉና ያልተከፈሉ)"),
    spare_requests: L("Spare requests", "የስፔር ጥያቄዎች"),
    leave_requests: L("Leave requests", "የፈቃድ ጥያቄዎች"),
  };
  const $ = id => document.getElementById(id);
  $("purgeCard").innerHTML = `
    <h2>${L("Delete old records (all employees)", "የድሮ መዝገቦችን አጥፋ (የሁሉም ሰራተኛ)")}</h2>
    <div class="grid">
      <div><label for="pgFrom">${L("From date", "ከቀን")}</label><input type="date" id="pgFrom"></div>
      <div><label for="pgTo">${L("To date", "እስከ ቀን")}</label><input type="date" id="pgTo"></div>
    </div>
    <p>${Object.entries(TYPES).map(([k, v]) => `<label style="display:block"><input type="checkbox" class="pgType" value="${k}" checked style="width:auto"> ${v}</label>`).join("")}</p>
    <p><button class="danger" id="pgBtn">${L("Back up and delete", "Backup አውርድና አጥፋ")}</button></p>
    <div id="pgMsg" class="msg"></div>`;

  const next = d => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
  const filter = {
    attendance: (q, f, to) => q.gte("day", f).lte("day", to),
    shipments: (q, f, to) => q.gte("sent_at", f + "T00:00:00+03:00").lt("sent_at", next(to) + "T00:00:00+03:00"),
    spare_requests: (q, f, to) => q.gte("requested_at", f + "T00:00:00+03:00").lt("requested_at", next(to) + "T00:00:00+03:00"),
    leave_requests: (q, f, to) => q.gte("from_day", f).lte("to_day", to),
  };

  async function readAll(table, f, to) {
    const all = [];
    for (;;) { // Supabase returns limited rows per call, so read in pages until empty
      const { data, error } = await filter[table](db.from(table).select("*"), f, to)
        .order(table === "attendance" ? "day" : "id").order(table === "attendance" ? "user_id" : "id")
        .range(all.length, all.length + 499);
      if (error) throw error;
      if (!data.length) return all;
      all.push(...data);
    }
  }

  $("pgBtn").onclick = async () => {
    const say = (text, ok) => { $("pgMsg").textContent = text; $("pgMsg").className = "msg" + (ok ? " ok" : ""); };
    const f = $("pgFrom").value, to = $("pgTo").value;
    const types = [...document.querySelectorAll(".pgType:checked")].map(c => c.value);
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" });
    say("");
    if (!f || !to || f > to || to >= today || !types.length)
      return say(L("Choose dates that end before today, and at least one record type.", "ከዛሬ በፊት የሚያልቅ ቀንና ቢያንስ አንድ የመዝገብ አይነት ምረጥ።"));
    $("pgBtn").disabled = true;
    try {
      const { data: profs, error: pe } = await db.from("profiles").select("id, full_name");
      if (pe) throw pe;
      const names = Object.fromEntries(profs.map(p => [p.id, p.full_name]));
      const wb = XLSX.utils.book_new(), counts = [];
      let total = 0;
      for (const k of types) {
        const rows = await readAll(k, f, to);
        total += rows.length;
        counts.push(`${TYPES[k]}: ${rows.length}`);
        const out = rows.map(r => ({ name: names[r.user_id || r.engineer_id || r.requester_id] || "", ...r }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), k);
      }
      if (!total) return say(L("No records in this range.", "በዚህ ቀን ክልል መዝገብ የለም።"));
      XLSX.writeFile(wb, `backup-${f}_${to}.xlsx`);
      if (!confirm(`${f} → ${to}\n${counts.join("\n")}\n\n` + L("Check that the backup file was saved. Delete these records permanently?", "Backup ፋይሉ መውረዱን አረጋግጥ። እነዚህ መዝገቦች ለዘላለም ይጥፉ?"))) return;
      const { data, error } = await db.rpc("purge_records", { p_from: f, p_to: to, p_types: types });
      if (error) throw error;
      say(L("Deleted: ", "ጠፍቷል፦ ") + Object.entries(data).map(([k, n]) => `${TYPES[k]} ${n}`).join(", "), true);
    } catch (e) { say(e.message); }
    finally { $("pgBtn").disabled = false; }
  };
})();
