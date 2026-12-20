/* PB SYSTEM v2 — gerenciador de fases (recomposição ↔ bulking limpo) com ajuste semanal de calorias */
(function () {
  const P = window.PB;
  const S = () => P.S;

  const PHASES = {
    recomp: { name: 'Recomposição', short: 'RECOMP', icon: '⚖️', goal: 'Peso estável (até ±0,5% por semana) e cintura diminuindo.',
      how: 'Calorias de manutenção e proteína alta. Você perde gordura e ganha músculo ao mesmo tempo.' },
    bulk: { name: 'Bulking limpo', short: 'BULK', icon: '📈', goal: 'Ganhar 0,25–0,5% do peso por semana, com a cintura quase parada.',
      how: 'Superávit pequeno (~250 kcal) para ganhar massa sem acumular muita gordura.' }
  };
  const KCAL_MIN = 1800, KCAL_MAX = 3800, SWITCH_KCAL = 250, GOAL_WEIGHT = 85;

  function ensure() {
    const s = S();
    if (!s.phase) s.phase = { cur: 'recomp', since: s.profile.startDate || P.today(), auto: true, adj: {}, hist: [], goal: GOAL_WEIGHT };
    const ph = s.phase;
    ph.adj = ph.adj || {}; ph.hist = ph.hist || []; if (ph.auto == null) ph.auto = true; ph.goal = ph.goal || GOAL_WEIGHT;
    return ph;
  }
  ensure();

  const days = (a, b) => Math.round((P.parse(b) - P.parse(a)) / 864e5);
  const r1 = n => Math.round(n * 10) / 10;
  const r2 = n => Math.round(n * 100) / 100;

  // média de peso numa semana (segunda a domingo)
  function weekAvg(ws) {
    const v = [];
    for (let i = 0; i < 7; i++) { const w = +P.peekDay(P.addDays(ws, i)).weight; if (w > 0) v.push(w); }
    return { n: v.length, avg: v.length ? r2(v.reduce((a, b) => a + b, 0) / v.length) : null };
  }
  const waists = () => Object.keys(S().days).sort().filter(k => +S().days[k].waist > 0).map(k => ({ k, v: +S().days[k].waist }));
  function lastWeight() {
    const ks = Object.keys(S().days).sort().filter(k => +S().days[k].weight > 0);
    return ks.length ? +S().days[ks[ks.length - 1]].weight : S().profile.weight;
  }
  // tendência da cintura: última medida vs a medida mais próxima de 4 semanas antes (mínimo 3 semanas de distância)
  function waistTrend(upTo) {
    const w = waists().filter(x => !upTo || x.k <= upTo);
    if (!w.length) return null;
    const last = w[w.length - 1];
    const older = w.filter(x => days(x.k, last.k) >= 21);
    if (!older.length) return { last, d: null };
    const ref = older.reduce((best, x) => Math.abs(days(x.k, last.k) - 28) < Math.abs(days(best.k, last.k) - 28) ? x : best);
    return { last, ref, d: r1(last.v - ref.v), span: days(ref.k, last.k) };
  }
  function waistAt(k) { // medida mais próxima de uma data
    const w = waists(); if (!w.length) return null;
    return w.reduce((best, x) => Math.abs(days(x.k, k)) < Math.abs(days(best.k, k)) ? x : best);
  }

  // análise de uma semana fechada (ws = segunda) contra a semana anterior
  function analyze(ws) {
    const ph = ensure(), a = weekAvg(P.addDays(ws, -7)), b = weekAvg(ws), t = waistTrend(P.addDays(ws, 6));
    const out = { ws, phase: ph.cur, prev: a.avg, cur: b.avg, nPrev: a.n, nCur: b.n, pct: null, delta: 0, waist: t && t.d, reason: '' };
    if (a.n < 3 || b.n < 3) { out.reason = 'Poucas pesagens para avaliar (registre o peso pelo menos 3× por semana, de manhã em jejum).'; out.nodata = true; return out; }
    const pct = r2((b.avg - a.avg) / a.avg * 100); out.pct = pct;
    const waistUp = t && t.d != null && t.d > 0.5;
    if (ph.cur === 'recomp') {
      if (pct > 0.5) { out.delta = waistUp ? -150 : -100; out.reason = 'Peso subindo rápido demais para recomposição' + (waistUp ? ' e cintura aumentando' : '') + '.'; }
      else if (pct < -0.75) { out.delta = 100; out.reason = 'Perdendo peso rápido demais: risco de perder músculo.'; }
      else out.reason = 'Peso estável, dentro da meta da recomposição.';
    } else {
      if (pct < 0) { out.delta = 150; out.reason = 'Peso caiu durante o bulking: faltam calorias.'; }
      else if (pct < 0.25) { out.delta = 100; out.reason = 'Ganho abaixo de 0,25% por semana: devagar demais.'; }
      else if (pct > 0.75) { out.delta = -150; out.reason = 'Ganho acima de 0,75% por semana: muita gordura junto.'; }
      else if (pct > 0.5) { out.delta = -100; out.reason = 'Ganho um pouco acima de 0,5% por semana.'; }
      else out.reason = 'Ganho de peso no ritmo certo para o bulking.';
    }
    return out;
  }

  // recomendação de troca de fase (a decisão é sempre do usuário)
  function recommendation() {
    const ph = ensure(), s = S(), wk = Math.floor(days(ph.since, P.today()) / 7), t = waistTrend(), h = +s.profile.height || 170;
    let r = null;
    if (ph.cur === 'recomp') {
      if (t && t.last.v / h <= 0.45 && wk >= 4)
        r = { to: 'bulk', key: 'ratio', why: 'Sua cintura está em ' + r1(t.last.v).toLocaleString('pt-BR') + ' cm (até 45% da altura): a barriga já está num bom nível. Hora de ganhar massa.' };
      else if (wk >= 8 && t && t.d != null && t.d > -0.5)
        r = { to: 'bulk', key: 'plateau', why: 'A cintura parou de diminuir nas últimas ' + Math.round(t.span / 7) + ' semanas, depois de ' + wk + ' semanas de recomposição. A recomposição já deu o que tinha que dar.' };
    } else {
      const w = lastWeight(), w0 = waistAt(ph.since), t2 = waistTrend();
      if (w >= ph.goal) r = { to: 'recomp', key: 'goal', why: 'Você chegou em ' + r1(w).toLocaleString('pt-BR') + ' kg, a sua meta de peso. Hora de definir.' };
      else if (w0 && t2 && t2.last.k > ph.since && t2.last.v - w0.v >= 3)
        r = { to: 'recomp', key: 'waist', why: 'A cintura subiu ' + r1(t2.last.v - w0.v).toLocaleString('pt-BR') + ' cm desde o início do bulking. Melhor voltar para a recomposição por um tempo.' };
    }
    if (r && ph.dismiss && ph.dismiss.key === ph.cur + ':' + r.key && ph.dismiss.until > P.today()) return null;
    return r;
  }

  // roda ao abrir o app: avalia a última semana fechada, uma vez por semana
  function tick() {
    const ph = ensure(), ws = P.addDays(P.weekStart(P.today()), -7);
    if (ph.adj[ws]) return null;
    if (!Object.keys(ph.adj).length || P.addDays(ws, -7) < ph.since) { ph.adj[ws] = { base: true }; P.save(); return null; } // primeira semana: só referência
    const a = analyze(ws), s = S().settings;
    const rec = { delta: a.delta, prev: a.prev, cur: a.cur, pct: a.pct, waist: a.waist, reason: a.reason, phase: a.phase, applied: false, kcalBefore: s.kcal };
    if (a.delta && ph.auto) {
      const nk = Math.max(KCAL_MIN, Math.min(KCAL_MAX, s.kcal + a.delta));
      rec.delta = nk - s.kcal; rec.applied = !!rec.delta; s.kcal = nk;
    }
    rec.kcal = s.kcal;
    ph.adj[ws] = rec; P.save();
    return rec;
  }

  function setPhase(to) {
    const ph = ensure(), s = S(), t = P.today();
    if (to === ph.cur) return;
    ph.hist.push({ phase: ph.cur, from: ph.since, to: t, kcal: s.settings.kcal });
    s.settings.kcal = Math.max(KCAL_MIN, Math.min(KCAL_MAX, s.settings.kcal + (to === 'bulk' ? SWITCH_KCAL : -SWITCH_KCAL)));
    s.settings.protein = Math.max(s.settings.protein, Math.round(2 * lastWeight() / 5) * 5); // ~2 g/kg
    ph.cur = to; ph.since = t; ph.dismiss = null;
    P.save();
  }
  function undo(ws) {
    const ph = ensure(), a = ph.adj[ws];
    if (!a || !a.applied) return false;
    S().settings.kcal = Math.max(KCAL_MIN, Math.min(KCAL_MAX, S().settings.kcal - a.delta));
    a.applied = false; a.undone = true; a.kcal = S().settings.kcal; P.save();
    return true;
  }
  function dismiss(key) { const ph = ensure(); ph.dismiss = { key: ph.cur + ':' + key, until: P.addDays(P.today(), 14) }; P.save(); }
  const weeksIn = () => Math.floor(days(ensure().since, P.today()) / 7);
  const label = () => PHASES[ensure().cur].name;

  window.PB_PHASE = { PHASES, ensure, analyze, recommendation, tick, setPhase, undo, dismiss, weekAvg, waistTrend, lastWeight, weeksIn, label };
})();
