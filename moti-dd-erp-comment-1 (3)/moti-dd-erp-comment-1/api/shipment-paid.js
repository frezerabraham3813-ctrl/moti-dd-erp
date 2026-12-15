// Vercel server function: the ADMIN marks a shipment as paid (it then disappears from the admin's list).
// The manager can undo it. Uses the same secret settings as manage-users.js:
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Vercel > Settings > Environment Variables).

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const svc = { apikey: KEY, ...(KEY && KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}) };
const call = (path, opts = {}) =>
  fetch(BASE + path, { ...opts, headers: { "Content-Type": "application/json", ...svc, ...(opts.headers || {}) } });

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  try {
    if (req.method !== "POST") return fail(405, "POST only");
    if (!BASE || !KEY) return fail(500, "Server is not configured (missing environment variables).");

    // Who is calling?
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    const who = await fetch(BASE + "/auth/v1/user", { headers: { apikey: KEY, Authorization: "Bearer " + token } });
    if (!who.ok) return fail(401, "Not logged in.");
    const caller = await who.json();
    const prof = await (await call(`/rest/v1/profiles?id=eq.${caller.id}&select=role,active`)).json();
    const role = prof[0] && prof[0].active ? prof[0].role : null;

    const { id, paid } = req.body || {};
    if (!/^[0-9a-f-]{36}$/.test(id || "")) return fail(400, "Unknown shipment.");
    // Mark paid: admin only. Undo: manager only.
    if (paid === true && role !== "admin") return fail(403, "Only the admin can mark shipments as paid.");
    if (paid === false && role !== "manager") return fail(403, "Only the manager can undo a payment.");
    if (typeof paid !== "boolean") return fail(400, "Bad request.");

    const r = await call(`/rest/v1/shipments?id=eq.${id}`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ reported: paid }),
    });
    const out = await r.json().catch(() => []);
    if (!r.ok || !out.length) return fail(400, "Could not update this shipment.");
    return res.json({ ok: true });
  } catch (e) {
    return fail(500, "Server error.");
  }
};
