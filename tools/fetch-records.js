#!/usr/bin/env node
// Fetch the SETS training record from the cloud so it can be analysed on this Mac.
//
//   node tools/fetch-records.js            → writes private/records.json and prints a summary
//
// Reads with the Supabase secret (service_role) key from this Mac's environment only:
//   SETS_SUPABASE_SERVICE_ROLE_KEY  (falls back to SOKUGAN_SUPABASE_SERVICE_ROLE_KEY: same project)
//   SETS_USER_ID                     (optional; falls back to SOKUGAN_USER_ID)
// The key never goes into the repo or the app. private/ is git-ignored: the repo is public.
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const cfg = fs.readFileSync(path.join(root, "sets-config.js"), "utf8");
const url = (cfg.match(/supabaseUrl:\s*"([^"]+)"/) || [])[1];
const key = process.env.SETS_SUPABASE_SERVICE_ROLE_KEY || process.env.SOKUGAN_SUPABASE_SERVICE_ROLE_KEY;
const uid = process.env.SETS_USER_ID || process.env.SOKUGAN_USER_ID || "";

if (process.argv.includes("--help")) { console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 10).join("\n")); process.exit(0); }
if (!url) { console.error("sets-config.js has no supabaseUrl."); process.exit(2); }
if (!key) {
  console.error("No secret key in this shell. Set SETS_SUPABASE_SERVICE_ROLE_KEY (or SOKUGAN_SUPABASE_SERVICE_ROLE_KEY) in ~/.zshrc.");
  process.exit(2);
}

(async () => {
  const q = `${url}/rest/v1/sets_state?select=user_id,state,rev,updated_at${uid ? "&user_id=eq." + encodeURIComponent(uid) : ""}`;
  const r = await fetch(q, {headers: {apikey: key, Authorization: "Bearer " + key}});
  if (!r.ok) { console.error("Cloud read failed:", r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const rows = await r.json();
  if (!rows.length) { console.error("No record in the cloud yet. Sign in on the phone: LOG > Backup & sync > Cloud sync."); process.exit(1); }
  if (rows.length > 1 && !uid) { console.error(`${rows.length} users found. Set SETS_USER_ID.`); process.exit(1); }
  const row = rows[0], d = row.state.data || {};
  const out = path.join(root, "private", "records.json");
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify({fetched: new Date().toISOString(), updated_at: row.updated_at, rev: row.rev, ...row.state}, null, 2));

  const log = d.log || [], tests = d.tests || [], p = d.profile || {};
  const t = tests[tests.length - 1];
  console.log(`Saved ${path.relative(process.cwd(), out)} (cloud updated ${row.updated_at}, rev ${row.rev})`);
  console.log(`Profile: bodyweight ${p.bw || "—"} kg, standards ${p.sex === "F" ? "women" : "men"}`);
  console.log(`Sessions: ${log.length}${log.length ? ` (${log[0].date} → ${log[log.length - 1].date})` : ""}`);
  if (t) console.log(`Latest test ${t.date}: ` + t.lifts.map(l => `${l.id} ${l.w}kg×${l.reps} → 1RM ${Math.round(l.e)}`).join(", "));
})().catch(e => { console.error(e.message || e); process.exit(1); });
