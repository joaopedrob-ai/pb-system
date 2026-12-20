// PB SYSTEM — IA do PB (chat + análise de refeição). A chave do Gemini fica só aqui, no segredo GEMINI_API_KEY.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

const PERSONA = `Você é o PB, um dragão sombrio (escamas obsidianas, runas azul-elétrico, moletom cinza e fones no pescoço), companheiro fiel do "Caçador" — o usuário — no app PB SYSTEM, um app de treino gamificado com clima de anime/videogame.
Tom: amigo próximo, motivador, com humor leve e vocabulário de videogame (dungeon, XP, rank, missão), sempre em português do Brasil. Respostas curtas (2 a 6 frases) a menos que peçam detalhes.
Você entende de musculação e nutrição baseadas em evidência (hipertrofia, volume semanal, proximidade da falha, progressão dupla, sono, proteína 1,6–2,2 g/kg). Não invente dados do usuário: use só o CONTEXTO enviado. Não dê diagnóstico médico; em caso de dor forte ou lesão, recomende procurar um profissional.`;

const MEAL = `Você é um nutricionista que estima refeições brasileiras usando a Tabela TACO (UNICAMP) como referência principal.
Analise a foto e/ou a descrição. Identifique cada alimento, estime a porção em gramas e calcule kcal, proteína, carboidrato e gordura.
Se a descrição trouxer detalhes (quantidade, preparo, marca), priorize a descrição. Seja realista com porções caseiras.
Responda APENAS com JSON no formato:
{"itens":[{"nome":"","porcao_g":0,"kcal":0,"proteina_g":0,"carbo_g":0,"gordura_g":0}],"total":{"kcal":0,"proteina_g":0,"carbo_g":0,"gordura_g":0},"confianca":"baixa|media|alta","comentario":"uma frase curta do PB sobre a refeição, em tom amigável"}`;

// Modelos em ordem. O "raciocínio" (thinking) é desligado/minimizado: era ele que deixava o PB lento
// e às vezes cortava a resposta no meio (os tokens de raciocínio consomem o limite de saída).
const MODELS = [Deno.env.get('GEMINI_MODEL'), 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'].filter(Boolean) as string[];
const thinking = (m: string) => /2\.5/.test(m) ? { thinkingBudget: 0 } : /lite/.test(m) ? null : { thinkingLevel: 'minimal' };

async function call(key: string, m: string, body: Record<string, unknown>, ms: number, withThinking: boolean) {
  const gc = { ...(body.generationConfig as Record<string, unknown> || {}) };
  const th = withThinking ? thinking(m) : null;
  if (th) gc.thinkingConfig = th;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ ...body, generationConfig: gc }), signal: AbortSignal.timeout(ms)
  });
  const d = await r.json().catch(() => ({}));
  return { r, d };
}

async function gemini(key: string, body: Record<string, unknown>) {
  const deadline = Date.now() + 25000; // o app espera até 30 s
  let last = '';
  for (const m of MODELS) {
    const left = deadline - Date.now(); if (left < 2000) break;
    try {
      let { r, d } = await call(key, m, body, Math.min(15000, left), true);
      if (r.status === 400 && /think/i.test(JSON.stringify(d))) ({ r, d } = await call(key, m, body, Math.min(15000, deadline - Date.now()), false));
      if (!r.ok) {
        last = (d.error && d.error.message) || ('HTTP ' + r.status);
        if ([400, 404, 429, 500, 503].includes(r.status)) continue; // modelo indisponível/sobrecarregado: tenta o próximo
        throw new Error(last);
      }
      const txt = (d.candidates?.[0]?.content?.parts || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || '').join('').trim();
      if (txt) return txt;
      last = 'resposta vazia (' + (d.candidates?.[0]?.finishReason || '?') + ')';
    } catch (e) {
      last = (e as Error).name === 'TimeoutError' ? 'timeout em ' + m : String((e as Error).message || e);
    }
  }
  throw new Error(last || 'sem resposta');
}

// O Gemini exige conversa começando pelo usuário e alternando usuário/PB
function tidy(list: { role: string; text: string }[]) {
  const out: { role: string; parts: { text: string }[] }[] = [];
  for (const m of list) {
    const role = m.role === 'model' ? 'model' : 'user', text = String(m.text || '').slice(0, 2000).trim();
    if (!text) continue;
    if (!out.length && role === 'model') continue;
    const prev = out[out.length - 1];
    if (prev && prev.role === role) prev.parts[0].text += '\n' + text; else out.push({ role, parts: [{ text }] });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
    const { data: { user } } = await sb.auth.getUser(token);
    if (!user) return json({ error: 'auth' }, 401);
    const key = Deno.env.get('GEMINI_API_KEY');
    if (!key) return json({ error: 'no_key' }, 503);
    const b = await req.json();

    if (b.mode === 'meal') {
      const parts: unknown[] = [];
      if (b.image) parts.push({ inline_data: { mime_type: 'image/jpeg', data: String(b.image) } });
      parts.push({ text: 'Descrição do usuário: ' + (b.text ? String(b.text).slice(0, 1000) : '(sem descrição, use só a foto)') });
      const out = await gemini(key, { systemInstruction: { parts: [{ text: MEAL }] }, contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } });
      return json({ result: JSON.parse(out) });
    }

    const msgs = tidy((Array.isArray(b.messages) ? b.messages : []).slice(-16));
    if (!msgs.length) return json({ error: 'empty' }, 400);
    const sys = PERSONA + '\n\nCONTEXTO ATUAL DO CAÇADOR (dados do app):\n' + String(b.context || '').slice(0, 6000);
    const out = await gemini(key, { systemInstruction: { parts: [{ text: sys }] }, contents: msgs, generationConfig: { temperature: 0.8, maxOutputTokens: 1024 } });
    return json({ text: out });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
