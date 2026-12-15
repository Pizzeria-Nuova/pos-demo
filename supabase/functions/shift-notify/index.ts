// shift-notify: Web Push ai dispositivi dello staff «in turno» (push_subscriptions.on_shift = true), escluso il dispositivo che ha generato l'evento.
// Versione template: nessun segreto nel repo. verify_jwt = true (solo utenti loggati) + controllo bp_is_staff() qui dentro.
// Le chiavi VAPID stanno in bp_hooks (RLS, solo service role): vapid_public, vapid_private, vapid_subject (mailto:...).
// Il contenuto dell'avviso non contiene nomi, indirizzi o numeri di telefono.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let vapidOk = false, cfgAt = 0;
async function initVapid() {
  if (vapidOk && Date.now() - cfgAt < 60_000) return true;
  const { data } = await sb.from("bp_hooks").select("key,value").in("key", ["vapid_public", "vapid_private", "vapid_subject"]);
  const c: Record<string, string> = {};
  for (const r of data || []) c[r.key] = String(r.value || "").trim();
  if (!c.vapid_public || !c.vapid_private || !c.vapid_subject) return false;
  webpush.setVapidDetails(c.vapid_subject, c.vapid_public, c.vapid_private);
  vapidOk = true; cfgAt = Date.now();
  return true;
}
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);

Deno.serve(async (req) => {
  if (req.method !== "POST") return J({ error: "method" }, 405);
  const auth = req.headers.get("Authorization") || "";
  // solo staff: chiamo bp_is_staff() con il JWT dell'utente (stessa regola della RLS)
  const asUser = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: isStaff } = await asUser.rpc("bp_is_staff");
  if (isStaff !== true) return J({ error: "forbidden" }, 403);
  if (!(await initVapid())) return J({ error: "vapid_missing" }, 500);

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* corpo vuoto */ }
  const payload = JSON.stringify({ title: cut(b.title, 80) || "Pizzeria", body: cut(b.body, 160), tag: cut(b.tag, 40) || "shift" });
  const except = cut(b.except_endpoint, 600);

  const { data: subs } = await sb.from("push_subscriptions").select("id,endpoint,p256dh,auth").eq("on_shift", true);
  let sent = 0, gone = 0;
  await Promise.all((subs || []).filter((s) => s.endpoint !== except).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 300, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { gone++; await sb.from("push_subscriptions").delete().eq("id", s.id); }
    }
  }));
  return J({ ok: true, sent, gone });
});
