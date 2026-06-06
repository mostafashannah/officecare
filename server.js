const express = require("express");
const webpush = require("web-push");
const path = require("path");

const app = express();
app.use(express.json({ limit: "10mb" }));

process.on("uncaughtException", err => console.error("UNCAUGHT:", err));
process.on("unhandledRejection", err => console.error("UNHANDLED:", err));

const VAPID_PUBLIC  = process.env.VAPID_PUBLIC  || "";
const VAPID_PRIVATE = process.env.VAPID_PRIVATE || "";
const RESEND_KEY    = process.env.RESEND_KEY    || "";

const SB_URL = process.env.SB_URL || "";
const SB_KEY = process.env.SB_KEY || "";
const sbHeaders = { "apikey": SB_KEY, "Authorization": `Bearer ${SB_KEY}`, "Content-Type": "application/json" };

// ── Supabase REST helpers ─────────────────────────────────────────────────────
async function sbGet(table, query = "") {
  const res = await fetch(`${SB_URL}/${table}?${query}`, { headers: sbHeaders });
  if (!res.ok) return [];
  return res.json();
}

async function sbGetOne(table, query = "") {
  const rows = await sbGet(table, query);
  return Array.isArray(rows) ? (rows[0] || null) : null;
}

async function sbInsert(table, body) {
  const res = await fetch(`${SB_URL}/${table}`, {
    method: "POST",
    headers: { ...sbHeaders, "Prefer": "return=representation" },
    body: JSON.stringify(body)
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Insert failed"); }
  const rows = await res.json();
  return rows[0] || null;
}

async function sbUpdate(table, query, body) {
  const res = await fetch(`${SB_URL}/${table}?${query}`, {
    method: "PATCH",
    headers: { ...sbHeaders, "Prefer": "return=representation" },
    body: JSON.stringify(body)
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Update failed"); }
  const rows = await res.json();
  return rows[0] || null;
}

async function sbUpsert(table, body) {
  const res = await fetch(`${SB_URL}/${table}`, {
    method: "POST",
    headers: { ...sbHeaders, "Prefer": "return=representation,resolution=merge-duplicates" },
    body: JSON.stringify(body)
  });
  return res.ok;
}

// ── Push helpers ──────────────────────────────────────────────────────────────
webpush.setVapidDetails("mailto:mostafashannah@gmail.com", VAPID_PUBLIC, VAPID_PRIVATE);

// Subscriptions stored in Supabase app_data row id=2 so deploys don't wipe them
async function loadSubs() {
  try {
    const row = await sbGetOne("app_data", "id=eq.2&select=data");
    return row?.data || [];
  } catch { return []; }
}

async function persistSubs(subs) {
  await sbUpsert("app_data", { id: 2, data: subs, updated_at: new Date().toISOString() });
}

async function saveSub(role, sub) {
  const subs = await loadSubs();
  const filtered = subs.filter(s => s.sub.endpoint !== sub.endpoint);
  filtered.push({ role, sub });
  await persistSubs(filtered);
}

async function pushToRole(role, title, body, tag) {
  const all = await loadSubs();
  const targets = role ? all.filter(s => s.role === role) : all;
  console.log(`pushToRole(${role}): ${targets.length} target(s) of ${all.length} total`);
  if (!targets.length) return;
  const payload = JSON.stringify({ title, body: body || "", tag: tag || "cleantrack" });
  const results = await Promise.allSettled(targets.map(s => webpush.sendNotification(s.sub, payload)));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`Push failed [${targets[i].role}]:`, r.reason?.statusCode, r.reason?.message);
    else console.log(`Push OK [${targets[i].role}]`);
  });
  const dead = new Set(targets.filter((_, i) => results[i].status === "rejected").map(s => s.sub.endpoint));
  if (dead.size) await persistSubs(all.filter(s => !dead.has(s.sub.endpoint)));
}

// ── Email helper ──────────────────────────────────────────────────────────────
async function sendEmail(to, subject, html) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "OfficeCare <noreply@admepro.com>", to, subject, html })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("Resend error:", JSON.stringify(err));
  }
  return res.ok;
}

// ── Time endpoint ─────────────────────────────────────────────────────────────
app.get("/api/time", (req, res) => res.json({ time: new Date().toISOString() }));

// ── Debug: list subscriptions ─────────────────────────────────────────────────
app.get("/api/subs-debug", async (req, res) => {
  const subs = await loadSubs();
  res.json({ count: subs.length, roles: subs.map(s => ({ role: s.role, endpoint: s.sub.endpoint.slice(-20) })) });
});

// ── Static files ──────────────────────────────────────────────────────────────
// Never cache sw.js, index.html, or app.js so updates are always picked up
const NO_CACHE = "no-cache, no-store, must-revalidate";
const noCache = (file) => (req, res) => { res.setHeader("Cache-Control", NO_CACHE); res.sendFile(path.join(__dirname, file)); };
app.get("/sw.js",      noCache("sw.js"));
app.get("/index.html", noCache("index.html"));
app.get("/app.js",     noCache("app.js"));
app.use(express.static(__dirname));

// ── App data ──────────────────────────────────────────────────────────────────
app.get("/api/data", async (req, res) => {
  try {
    const row = await sbGetOne("app_data", "id=eq.1&select=data");
    res.json({ data: row ? row.data : null });
  } catch (e) { res.json({ data: null }); }
});

app.post("/api/data", async (req, res) => {
  const { data } = req.body;
  if (!data) return res.status(400).json({ error: "No data" });
  try {
    const row = await sbGetOne("app_data", "id=eq.1&select=data");
    const existing = row?.data || {};
    const ARRAY_KEYS = ["tasks","confirmations","approvals","supplyRequests","notifications","ratings","performanceRecords"];
    const merged = { ...existing, ...data };

    // If server has a reset_token that differs from client, the client is stale.
    // Reject its operational arrays — server data wins entirely for those keys.
    const serverToken = existing.reset_token || "";
    const clientToken = data.reset_token     || "";
    const staleClient = serverToken && serverToken !== clientToken;

    if (staleClient) {
      // Stale client: keep server arrays, only allow non-operational fields through
      ARRAY_KEYS.forEach(key => { merged[key] = existing[key] || []; });
      console.log(`Rejected stale upload (token mismatch): kept server arrays`);
    } else {
      // Fresh client: union arrays so no device can wipe another device's records
      ARRAY_KEYS.forEach(key => {
        const existArr = existing[key] || [];
        const newArr   = data[key]     || [];
        const byId = new Map();
        existArr.forEach(x => x.id && byId.set(x.id, x));
        newArr.forEach(x => x.id && byId.set(x.id, x)); // incoming wins per-record
        merged[key] = [...byId.values()];
      });
    }

    await sbUpsert("app_data", { id: 1, data: merged, updated_at: new Date().toISOString() });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Auth: send OTP ────────────────────────────────────────────────────────────
app.post("/api/auth/send-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });
  try {
    const user = await sbGetOne("users", `email=eq.${encodeURIComponent(email.toLowerCase().trim())}&active=eq.true`);
    if (!user) return res.status(404).json({ error: "No account found with this email" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    await sbUpdate("users", `id=eq.${user.id}`, { otp, otp_expires_at: expires });

    const sent = await sendEmail(
      user.email,
      "Your OfficeCare verification code",
      `<div style="font-family:sans-serif;max-width:400px;margin:40px auto;padding:32px;border-radius:16px;border:1px solid #e2e8f0">
        <h2 style="color:#d90b2c;margin:0 0 8px">🏢 OfficeCare</h2>
        <p style="color:#64748b;margin:0 0 24px">Hello ${user.name}, here is your login code:</p>
        <div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#1e293b;text-align:center;padding:24px;background:#f8fafc;border-radius:12px">${otp}</div>
        <p style="color:#94a3b8;font-size:13px;margin:16px 0 0;text-align:center">Valid for 10 minutes. Do not share this code.</p>
      </div>`
    );

    if (!sent) return res.status(500).json({ error: "Failed to send email" });
    res.json({ ok: true, name: user.name });
  } catch (e) { console.error("send-otp error:", e); res.status(500).json({ error: e.message }); }
});

// ── Auth: verify OTP ──────────────────────────────────────────────────────────
app.post("/api/auth/verify-otp", async (req, res) => {
  const { email, otp } = req.body;
  try {
    const user = await sbGetOne("users", `email=eq.${encodeURIComponent(email.toLowerCase().trim())}`);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (!user.otp || user.otp !== otp) return res.status(400).json({ error: "Invalid code" });
    if (new Date(user.otp_expires_at) < new Date()) return res.status(400).json({ error: "Code expired — request a new one" });

    await sbUpdate("users", `id=eq.${user.id}`, { otp: null, otp_expires_at: null, email_verified: true });
    res.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, pin: user.pin } });
  } catch (e) { console.error("verify-otp error:", e); res.status(500).json({ error: e.message }); }
});

// ── Auth: verify PIN ──────────────────────────────────────────────────────────
app.post("/api/auth/verify-pin", async (req, res) => {
  const { email, pin } = req.body;
  try {
    const user = await sbGetOne("users", `email=eq.${encodeURIComponent(email.toLowerCase().trim())}&active=eq.true&select=id,name,email,role,pin`);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.pin !== pin) return res.status(400).json({ error: "Wrong PIN" });
    res.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Users: admin management ───────────────────────────────────────────────────
app.get("/api/users", async (req, res) => {
  try {
    const users = await sbGet("users", "select=id,name,email,phone,role,email_verified,active,created_at&order=created_at");
    res.json({ users: users || [] });
  } catch { res.json({ users: [] }); }
});

app.post("/api/users", async (req, res) => {
  const { name, email, phone, role, pin } = req.body;
  if (!name || !email || !pin) return res.status(400).json({ error: "name, email and pin are required" });
  try {
    const user = await sbInsert("users", { name, email: email.toLowerCase().trim(), phone: phone || null, role: role || "office_boy", pin });
    await sendEmail(user.email, "Welcome to OfficeCare",
      `<div style="font-family:sans-serif;max-width:400px;margin:40px auto;padding:32px;border-radius:16px;border:1px solid #e2e8f0">
        <h2 style="color:#d90b2c;margin:0 0 8px">🏢 OfficeCare</h2>
        <p style="color:#1e293b">Hello <strong>${name}</strong>, your account has been created.</p>
        <p style="color:#64748b">Open the app at <a href="https://office.admepro.com">office.admepro.com</a> and log in with your email to get started.</p>
        <p style="color:#94a3b8;font-size:13px">Your PIN has been set by your manager.</p>
      </div>`
    );
    res.json({ user });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.put("/api/users/:id", async (req, res) => {
  const { name, email, phone, role, pin, active } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (email !== undefined) updates.email = email.toLowerCase().trim();
  if (phone !== undefined) updates.phone = phone;
  if (role !== undefined) updates.role = role;
  if (pin !== undefined) updates.pin = pin;
  if (active !== undefined) updates.active = active;
  try {
    const user = await sbUpdate("users", `id=eq.${req.params.id}`, updates);
    res.json({ user });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete("/api/users/:id", async (req, res) => {
  try { await sbUpdate("users", `id=eq.${req.params.id}`, { active: false }); } catch {}
  res.json({ ok: true });
});

// ── Push subscriptions ────────────────────────────────────────────────────────
app.get("/api/vapid-public-key", (req, res) => res.json({ key: VAPID_PUBLIC }));

app.post("/api/subscribe", async (req, res) => {
  const { subscription, role } = req.body;
  if (!subscription?.endpoint) return res.status(400).json({ error: "Invalid" });
  try {
    await saveSub(role || "office_boy", subscription);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/test-push", async (req, res) => {
  const role = req.query.role || "admin";
  try {
    await pushToRole(role, "🔔 Test Push", `Push test for role: ${role} at ${new Date().toISOString()}`, "test");
    res.json({ ok: true, role });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/notify-manager", (req, res) => {
  const { title, body, tag } = req.body;
  pushToRole("manager", title, body, tag).catch(() => {});
  res.json({ ok: true });
});

app.post("/api/notify-staff", (req, res) => {
  const { title, body, tag } = req.body;
  pushToRole("office_boy", title, body, tag).catch(() => {});
  res.json({ ok: true });
});

app.post("/api/notify-admin", (req, res) => {
  const { title, body, tag } = req.body;
  pushToRole("admin", title, body, tag).catch(() => {});
  res.json({ ok: true });
});

// ── Server-side geofence ──────────────────────────────────────────────────────
const OFFICE_LAT    = 30.0638783;
const OFFICE_LNG    = 31.4733943;
const OFFICE_RADIUS = 300; // metres
const geofenceState  = {}; // { userId: true|false }  — in-memory; resets on deploy
const lastLocation   = {}; // { userId: { name, role, lat, lng, dist, inside, time } }
const lastPushSent   = {}; // { userId: timestamp } — throttle location pushes to 1/hr

function haversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

app.post("/api/location", async (req, res) => {
  try {
    const { userId, userName, role, lat, lng } = req.body;
    if (!userId || lat == null || lng == null) return res.status(400).json({ error: "Invalid" });

    const dist   = haversineM(lat, lng, OFFICE_LAT, OFFICE_LNG);
    const inside = dist <= OFFICE_RADIUS;
    const prev   = geofenceState[userId]; // undefined = first report

    geofenceState[userId] = inside;
    lastLocation[userId]  = { name: userName, role, lat, lng, dist: Math.round(dist), inside, time: new Date().toISOString() };

    // Send live location push to admin — throttled to once per hour per user
    if (role === "office_boy" || role === "manager") {
      const now        = Date.now();
      const lastSent   = lastPushSent[userId] || 0;
      const ONE_HOUR   = 60 * 60 * 1000;
      if (now - lastSent >= ONE_HOUR) {
        lastPushSent[userId] = now;
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const status  = inside
          ? `✅ At office (${Math.round(dist)}m from center)`
          : `🔴 Outside office — ${Math.round(dist)}m away`;
        await pushToRole("admin", `📍 ${userName}`, `${status} | ${mapsUrl}`, `location-${userId}`);
        console.log(`📍 Location push sent: ${userName} — ${Math.round(dist)}m, inside=${inside}`);
      }
    }

    if (prev === true && !inside) {
      // Left the office
      const title = "⚠️ Staff Left Office";
      const body  = `${userName} has left the office (${Math.round(dist)}m away)`;
      console.log(`📍 Geofence EXIT: ${userName} — ${Math.round(dist)}m`);
      await pushToRole("manager", title, body, "geofence-exit");
      // Save in-app notification
      const row = await sbGetOne("app_data", "id=eq.1&select=data");
      if (row?.data) {
        const notif = { id: srvUid(), user_id: "__managers__", type: "geofence_exit", message: body, created_at: new Date().toISOString(), read: false };
        const updated = { ...row.data, notifications: [...(row.data.notifications || []), notif] };
        await sbUpsert("app_data", { id: 1, data: updated, updated_at: new Date().toISOString() });
      }
    } else if (prev === false && inside) {
      // Arrived at office
      const title = "✅ Staff Arrived";
      const body  = `${userName} has arrived at the office`;
      console.log(`📍 Geofence ENTER: ${userName}`);
      await pushToRole("manager", title, body, "geofence-enter");
      const row = await sbGetOne("app_data", "id=eq.1&select=data");
      if (row?.data) {
        const notif = { id: srvUid(), user_id: "__managers__", type: "geofence_enter", message: body, created_at: new Date().toISOString(), read: false };
        const updated = { ...row.data, notifications: [...(row.data.notifications || []), notif] };
        await sbUpsert("app_data", { id: 1, data: updated, updated_at: new Date().toISOString() });
      }
    }

    res.json({ ok: true, inside, dist: Math.round(dist) });
  } catch (e) { console.error("location error:", e.message); res.status(500).json({ error: e.message }); }
});

// Return last known locations of all staff
app.get("/api/locations", (req, res) => {
  const staff = Object.entries(lastLocation)
    .filter(([, u]) => u.role === "office_boy" || u.role === "manager")
    .map(([userId, u]) => ({ userId, ...u }));
  res.json({ ok: true, staff });
});

// Send admin a push with latest known location of all office boys + managers
app.get("/api/test-location", async (req, res) => {
  try {
    const staff = Object.values(lastLocation).filter(u => u.role === "office_boy" || u.role === "manager");
    if (!staff.length) return res.json({ ok: false, message: "No location data yet — staff must open the app first" });
    for (const u of staff) {
      const mapsUrl = `https://maps.google.com/?q=${u.lat},${u.lng}`;
      const status  = u.inside ? `✅ At office (${u.dist}m)` : `🔴 Outside — ${u.dist}m away`;
      const ago     = Math.round((Date.now() - new Date(u.time).getTime()) / 60000);
      await pushToRole("admin", `📍 ${u.name}`, `${status} | Updated ${ago}min ago | ${mapsUrl}`, `location-test-${u.role}`);
    }
    res.json({ ok: true, sent: staff.length, staff });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Cairo time helpers ────────────────────────────────────────────────────────
const WORK_DAYS = [0, 1, 2, 3, 4]; // Sun–Thu

// Default schedule templates (mirrors SCHEDULE_TEMPLATES_DEFAULT in app.jsx)
const DEFAULT_TEMPLATES = (() => {
  const templates = [];
  let n = 1;
  const hourlySlots = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];
  ["r9","r10"].forEach(roomId => {
    ["bathroom_clean","bathroom_supplies"].forEach(task_type => {
      hourlySlots.forEach(time => {
        templates.push({ id:`st${n++}`, room_id:roomId, task_type, time_of_day:time, days_of_week:WORK_DAYS, active:true });
      });
    });
  });
  hourlySlots.forEach(time => {
    templates.push({ id:`st${n++}`, room_id:"r7", task_type:"cleaning", time_of_day:time, days_of_week:WORK_DAYS, active:true });
  });
  [{ id:"r6",time:"09:00"},{ id:"r1",time:"09:00"},{ id:"r2",time:"09:20"},{ id:"r3",time:"09:40"},{ id:"r4",time:"10:00"},{ id:"r5",time:"10:20"}]
    .forEach(room => templates.push({ id:`st${n++}`, room_id:room.id, task_type:"cleaning", time_of_day:room.time, days_of_week:WORK_DAYS, active:true }));
  return templates;
})();
function getCairoDateStr() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const p = {}; parts.forEach(({ type, value }) => { p[type] = value; });
  return `${p.year}-${p.month}-${p.day}`;
}
function getCairoDayOfWeek() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", weekday: "short" }).formatToParts(new Date());
  const day = parts.find(p => p.type === "weekday")?.value;
  return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(day);
}
function getCairoTime() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const p = {}; parts.forEach(({ type, value }) => { p[type] = value; });
  return `${p.hour}:${p.minute}`;
}
const srvUid = () => Math.random().toString(36).slice(2, 10);

// ── Cron: auto-generate today's tasks if not done yet ────────────────────────
const TASK_LABELS = { cleaning: "Cleaning 🧹", audit: "Audit 🔍", drinks: "Drinks ☕", bathroom_clean: "Clean Check 🚿", bathroom_supplies: "Supplies Check 🧴" };

// ── Cron: runs every minute — creates tasks exactly at their scheduled time ───
// Each task is created individually when its time arrives, with its own push.
async function tickTasks() {
  try {
    const day = getCairoDayOfWeek();
    if (!WORK_DAYS.includes(day)) return; // weekend — skip

    const row = await sbGetOne("app_data", "id=eq.1&select=data");
    const appData = row?.data;
    if (!appData) return;

    const todayISO = getCairoDateStr();
    const time     = getCairoTime(); // "HH:MM" Cairo now

    const templates = (appData.scheduleTemplates && appData.scheduleTemplates.length > 0)
      ? appData.scheduleTemplates : DEFAULT_TEMPLATES;
    const rooms = appData.rooms || [];

    // Which tasks already exist in DB today?
    const existingKeys = new Set(
      (appData.tasks || [])
        .filter(t => (t.scheduled_for || "").startsWith(todayISO))
        .map(t => `${t.room_id}-${t.task_type}-${(t.scheduled_for || "").slice(11, 16)}`)
    );

    // Templates whose time matches right now and haven't been created yet
    const due = templates.filter(t =>
      t.active &&
      (t.days_of_week || []).includes(day) &&
      t.time_of_day === time &&
      !existingKeys.has(`${t.room_id}-${t.task_type}-${t.time_of_day}`)
    );

    if (!due.length) return;

    const officeBoys = await sbGet("users", "role=eq.office_boy&active=eq.true&select=id,name,role");
    if (!officeBoys.length) return;
    const boy = officeBoys[0];
    const nowISO = new Date().toISOString();

    const newTasks = due.map(t => ({
      id: srvUid(), room_id: t.room_id, task_type: t.task_type,
      scheduled_for: `${todayISO}T${t.time_of_day}:00`,
      is_on_demand: false, status: "pending",
      assigned_to: boy.id, created_at: nowISO, created_by: "auto", notes: ""
    }));

    // One in-app notification listing the new tasks
    const taskList = due.map(t => {
      const room = rooms.find(r => r.id === t.room_id);
      return `${TASK_LABELS[t.task_type] || t.task_type} — ${room?.name || t.room_id}`;
    }).join(", ");

    const notif = {
      id: srvUid(), user_id: boy.id, type: "task_assigned",
      message: `⏰ ${time} — New task${newTasks.length > 1 ? "s" : ""}: ${taskList}`,
      created_at: nowISO, read: false
    };

    const updated = {
      ...appData,
      scheduleTemplates: templates,
      tasks: [...(appData.tasks || []), ...newTasks],
      notifications: [...(appData.notifications || []), notif]
    };

    await sbUpsert("app_data", { id: 1, data: updated, updated_at: nowISO });
    console.log(`⏰ ${time} — Created ${newTasks.length} task(s) for ${boy.name}: ${taskList}`);

    // Push notification for each new task individually
    for (const t of due) {
      const room = rooms.find(r => r.id === t.room_id);
      const label = TASK_LABELS[t.task_type] || t.task_type;
      await pushToRole("office_boy",
        `⏰ New Task at ${time}`,
        `${label} — ${room?.name || t.room_id}`,
        "task-due"
      );
    }
  } catch (e) { console.error("tickTasks error:", e.message); }
}

// Run every minute — tasks are created exactly at their scheduled time
tickTasks().catch(() => {}); // run once on startup for any tasks due right now
setInterval(tickTasks, 60 * 1000);

// ── Cron: delay reminders (every 5 min) + auto-mark missed after 30 min ──────
async function getCairoMinutes() {
  const t = getCairoTime(); // "HH:MM"
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

async function tickDelays() {
  try {
    const day = getCairoDayOfWeek();
    if (!WORK_DAYS.includes(day)) return;

    const row = await sbGetOne("app_data", "id=eq.1&select=data");
    const appData = row?.data;
    if (!appData) return;

    const todayISO   = getCairoDateStr();
    const nowMinutes = await getCairoMinutes();
    const rooms      = appData.rooms || [];

    let anyMissed = false;
    const reminders = [];

    const updatedTasks = (appData.tasks || []).map(t => {
      if (t.is_on_demand) return t;
      if (!["pending", "in_progress"].includes(t.status)) return t;
      if (!(t.scheduled_for || "").startsWith(todayISO)) return t;

      const timeStr = (t.scheduled_for || "").slice(11, 16); // "HH:MM"
      const [th, tm] = timeStr.split(":").map(Number);
      const taskMin  = th * 60 + tm;
      const diffMin  = nowMinutes - taskMin;

      if (diffMin >= 30) {
        // ≥30 min overdue → mark as not_done
        anyMissed = true;
        console.log(`⛔ Auto-missed: ${t.id} (${timeStr}, ${diffMin}min overdue)`);
        return { ...t, status: "not_done", auto_missed_at: new Date().toISOString() };
      } else if (diffMin >= 5) {
        // 5–29 min overdue → queue a reminder push
        reminders.push(t);
      }
      return t;
    });

    // Send one push summarising all overdue tasks
    if (reminders.length > 0) {
      const body = reminders.map(t => {
        const room = rooms.find(r => r.id === t.room_id);
        return `${TASK_LABELS[t.task_type] || t.task_type} — ${room?.name || t.room_id}`;
      }).join(", ");
      await pushToRole("office_boy", "⚠️ Overdue Task Reminder", body, "delay-reminder");
      console.log(`⚠️ Sent delay reminder for ${reminders.length} task(s)`);
    }

    // Persist auto-missed changes
    if (anyMissed) {
      const updated = { ...appData, tasks: updatedTasks };
      await sbUpsert("app_data", { id: 1, data: updated, updated_at: new Date().toISOString() });
    }
  } catch (e) { console.error("tickDelays error:", e.message); }
}

tickDelays().catch(() => {});
setInterval(tickDelays, 5 * 60 * 1000); // every 5 minutes

// ── SPA fallback ──────────────────────────────────────────────────────────────
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "index.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("OfficeCare running on port", PORT));
