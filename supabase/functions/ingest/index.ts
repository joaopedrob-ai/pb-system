// PB SYSTEM — recebe dados do Atalho do iPhone (sono, passos, kcal da band, água) e guarda na caixa de entrada do app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
const num = (v: unknown) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : undefined; };

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    let b: Record<string, unknown> = {};
    if (req.method === 'POST') { try { b = await req.json(); } catch { b = {}; } }
    url.searchParams.forEach((v, k) => { if (b[k] === undefined) b[k] = v; });
    const token = req.headers.get('x-pb-token') || String(b.token || '');
    if (!token || token.length < 20) return json({ ok: false, error: 'token' }, 401);
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: t } = await sb.from('pb_tokens').select('user_id').eq('token', token).maybeSingle();
    if (!t) return json({ ok: false, error: 'token' }, 401);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || '')) ? String(b.date) : new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    const payload: Record<string, unknown> = { date };
    for (const f of ['sleep_h', 'sleep_q', 'steps', 'kcal', 'hr_rest', 'water_ml', 'weight', 'cardio_min']) { const n = num(b[f]); if (n !== undefined) payload[f] = n; }
    if (b.cardio_type) payload.cardio_type = String(b.cardio_type).slice(0, 40);
    if (Object.keys(payload).length < 2) return json({ ok: false, error: 'vazio' }, 400);
    const { error } = await sb.from('pb_inbox').insert({ user_id: t.user_id, payload });
    if (error) throw error;
    return json({ ok: true, recebido: payload });
  } catch (e) {
    return json({ ok: false, error: String((e as Error).message || e) }, 500);
  }
});
