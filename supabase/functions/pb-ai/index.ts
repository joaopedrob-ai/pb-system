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

async function gemini(key: string, body: unknown) {
  const models = [Deno.env.get('GEMINI_MODEL'), 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'].filter(Boolean) as string[];
  let last = '';
  for (const m of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      last = (d.error && d.error.message) || ('HTTP ' + r.status);
      if ([404, 429, 500, 503].includes(r.status)) continue; // modelo indisponível/sobrecarregado: tenta o próximo
      throw new Error(last);
    }
    return (d.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || '').join('');
  }
  throw new Error(last);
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

    const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-16).map((m: { role: string; text: string }) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text).slice(0, 2000) }] }));
    if (!msgs.length) return json({ error: 'empty' }, 400);
    const sys = PERSONA + '\n\nCONTEXTO ATUAL DO CAÇADOR (dados do app):\n' + String(b.context || '').slice(0, 6000);
    const out = await gemini(key, { systemInstruction: { parts: [{ text: sys }] }, contents: msgs, generationConfig: { temperature: 0.8, maxOutputTokens: 800 } });
    return json({ text: out.trim() });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
