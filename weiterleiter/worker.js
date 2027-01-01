// Weiterleiter für die Zuhause-App: gibt fertig verschlüsselte Mitteilungen an Apple, Google oder Mozilla weiter.
// Geplante Wiederholungen liegen verschlüsselt höchstens 6 Stunden im Speicher PLAN. Den Inhalt kann er nicht lesen.
const APP = 'https://mein-buecherregal.github.io';
const ZIELE = /^(web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)$/;
const ID = /^[A-Za-z0-9_-]{8,64}$/;
const FRIST = { expirationTtl: 21600 };
const gueltig = z => { try { const u = new URL(z); return u.protocol === 'https:' && !u.port && ZIELE.test(u.hostname); } catch { return false; } };
const schick = (ziel, ausweis, inhalt) => fetch(ziel, { method: 'POST', redirect: 'manual', body: inhalt, headers: { 'Authorization': ausweis, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', 'TTL': '3300', 'Urgency': 'high' } });
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'X-Ziel, X-Ausweis, Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
    const sag = (status, text = '') => new Response(status === 204 ? null : text, { status, headers: cors });
    if (req.method === 'OPTIONS') return sag(204);
    if (req.method !== 'POST') return sag(200, 'Zuhause: Weiterleiter bereit' + (env.PLAN ? ', Wiederholungen an' : ''));
    if (req.headers.get('Origin') !== APP) return sag(403, 'Nicht erlaubt');
    const weg = new URL(req.url).pathname;
    if (weg === '/plan' || weg === '/stopp') {
      if (!env.PLAN) return sag(501, 'Speicher fehlt');
      const text = await req.text();
      if (text.length > 60000) return sag(413, 'Inhalt zu gross');
      let d; try { d = JSON.parse(text); } catch { return sag(400, 'Unlesbar'); }
      if (!d || !ID.test(d.id)) return sag(400, 'Kennung fehlt');
      if (weg === '/stopp') { await env.PLAN.put('x:' + d.id, '1', FRIST); await env.PLAN.delete('s:' + d.id); return sag(200, 'gestoppt'); }
      const jetzt = Date.now(), ok = Array.isArray(d.liste) && d.liste.length > 0 && d.liste.length <= 12 && d.liste.every(e => gueltig(e.ziel) && e.um > jetzt && e.um < jetzt + 18e6 && typeof e.ausweis === 'string' && typeof e.inhalt === 'string' && e.inhalt.length < 6000);
      if (!ok) return sag(400, 'Plan ungültig');
      await env.PLAN.put('s:' + d.id, JSON.stringify(d.liste), { ...FRIST, metadata: { um: Math.min(...d.liste.map(e => e.um)) } });
      return sag(200, 'geplant');
    }
    const ziel = req.headers.get('X-Ziel');
    if (!gueltig(ziel)) return sag(400, 'Ziel nicht erlaubt');
    const inhalt = await req.arrayBuffer();
    if (!inhalt.byteLength || inhalt.byteLength > 4096) return sag(413, 'Inhalt zu gross');
    const r = await schick(ziel, req.headers.get('X-Ausweis') || '', inhalt);
    return sag(r.status === 204 ? 201 : r.status, (await r.text()).slice(0, 200));
  },
  // Läuft alle 5 Minuten und verschickt fällige Wiederholungen
  async scheduled(ereignis, env) {
    const jetzt = Date.now();
    for (const k of (await env.PLAN.list({ prefix: 's:' })).keys) {
      if ((k.metadata?.um || 0) > jetzt) continue;
      const liste = await env.PLAN.get(k.name, 'json');
      if (!liste || await env.PLAN.get('x:' + k.name.slice(2))) { await env.PLAN.delete(k.name); continue; }
      const rest = liste.filter(e => e.um > jetzt), faellig = new Map(liste.filter(e => e.um <= jetzt).sort((a, b) => a.um - b.um).map(e => [e.ziel, e]));
      if (rest.length) await env.PLAN.put(k.name, JSON.stringify(rest), { ...FRIST, metadata: { um: Math.min(...rest.map(e => e.um)) } });
      else await env.PLAN.delete(k.name);
      for (const e of faellig.values()) await schick(e.ziel, e.ausweis, Uint8Array.from(atob(e.inhalt), c => c.charCodeAt(0))).catch(() => {});
    }
  }
};
