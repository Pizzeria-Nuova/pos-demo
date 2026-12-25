// cust-notify: avvisa il telefono del cliente quando il suo ordine in sala è Pronto (sql/sala_06_push.sql).
// Versione template: nessun segreto nell'ambiente. Chiavi VAPID e segreto webhook stanno in bp_hooks (RLS, solo service role):
//   notify_secret (stesso di order-notify), vapid_public, vapid_private, vapid_subject (mailto:...).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let cfg: Record<string, string> | null = null, cfgAt = 0;
async function getCfg() {
  if (cfg && Date.now() - cfgAt < 60_000) return cfg;
  const { data } = await sb.from("bp_hooks").select("key,value")
    .in("key", ["notify_secret", "vapid_public", "vapid_private", "vapid_subject"]);
  const c: Record<string, string> = {};
  for (const r of data || []) c[r.key] = String(r.value || "").trim();
  if (c.vapid_public && c.vapid_private && c.vapid_subject) webpush.setVapidDetails(c.vapid_subject, c.vapid_public, c.vapid_private);
  cfg = c; cfgAt = Date.now();
  return c;
}

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
const TIMES = 4, GAP = 3000; // come uno squillo: 4 avvisi di seguito
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ring(id: number) {
  let call: number | null = null;
  for (let i = 0; i < TIMES; i++) {
    const { data: o } = await sb.from("orders").select("id,status,call_no,call_count,table_no,track_token,notes,order_type").eq("id", id).maybeSingle();
    if (!o || o.status !== "Pronto") return; // ritirato: basta
    if (o.order_type === "Consegna" && !o.call_no) return; // consegna: «Pronto» in negozio non è una chiamata per il cliente
    if (call === null) call = o.call_count;
    else if (o.call_count !== call) return; // c'è un «Richiama» più nuovo, squilla quello
    const num = o.call_no || (String(o.notes || "").match(/\[SALA ([A-Z]\d+)\]/) || [])[1] || "";
    const payload = JSON.stringify({
      title: "🔔 È PRONTO! " + (o.table_no ? "Tavolo " + o.table_no : "Numero " + num),
      body: o.table_no ? "Sta arrivando al tuo tavolo" : "Vieni a ritirarlo al banco",
      t: o.track_token,
      c: call,
    });
    const { data: subs } = await sb.from("bp_cust_push").select("*").eq("order_id", o.id);
    if (!subs || !subs.length) return;
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 120, urgency: "high" });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        console.log("push error", code);
        if (code === 404 || code === 410) await sb.from("bp_cust_push").delete().eq("order_id", o.id).eq("endpoint", s.endpoint);
      }
    }));
    if (i < TIMES - 1) await wait(GAP);
  }
}

// «Sono qui»: il fattorino è arrivato (sql/demo_sync_01.sql, bp_door_call). Si ferma quando il cliente risponde o l'ordine è consegnato.
async function door(id: number) {
  let call: number | null = null;
  for (let i = 0; i < TIMES; i++) {
    const { data: o } = await sb.from("orders").select("id,status,track_token").eq("id", id).maybeSingle();
    const { data: d } = await sb.from("order_door").select("calls,reply").eq("order_id", id).maybeSingle();
    if (!o || !d || o.status !== "In consegna" || d.reply) return;
    if (call === null) call = d.calls;
    else if (d.calls !== call) return;
    const { data: subs } = await sb.from("bp_cust_push").select("*").eq("order_id", id);
    if (!subs || !subs.length) return;
    const payload = JSON.stringify({ title: "🛵 Il fattorino è qui sotto!", body: "Tocca per rispondere: scendo, 2 minuti, suona", t: o.track_token, c: "d" + call });
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 120, urgency: "high" });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("bp_cust_push").delete().eq("order_id", id).eq("endpoint", s.endpoint);
      }
    }));
    if (i < TIMES - 1) await wait(GAP);
  }
}

Deno.serve(async (req) => {
  const c = await getCfg();
  if (!c.notify_secret || !c.vapid_private || req.headers.get("x-webhook-secret") !== c.notify_secret) {
    return new Response("unauthorized", { status: 401 });
  }
  const { id, kind } = await req.json();
  EdgeRuntime.waitUntil((kind === "door" ? door(Number(id)) : ring(Number(id))).catch((e) => console.log("ring error", String(e))));
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
});
