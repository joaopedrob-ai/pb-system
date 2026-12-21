/* PB SYSTEM — estado e motor de XP (determinístico: tudo é recalculado a partir dos dados) */
(function () {
  const D = window.PB_DATA;
  const KEY = 'pbsystem-v1';

  // ---------- datas ----------
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dk(d); };
  const today = () => dk(new Date());
  const weekStart = k => { const d = parse(k); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dk(d); };

  // ---------- estado ----------
  function defaults() {
    return {
      v: 1,
      profile: { name: 'Caçador PB', weight: 70, height: 170, startDate: today() },
      settings: { water: 3000, protein: 140, kcal: 2550, cardio: 30, steps: 8000 },
      sessions: [],          // treinos finalizados
      active: null,          // treino em andamento
      days: {},              // registros por dia
      measures: [],          // medidas mensais
      reminders: [],         // {id,name,every,start}
      deloadWeeks: [],       // segundas-feiras das semanas de deload
      seen: { level: 1 },
      overrides: {}          // cargas iniciais editadas
    };
  }
  // ajustes únicos nas metas salvas (o flag vai junto na sincronização, então roda uma vez só)
  function migrate(s) {
    s.mig = s.mig || {};
    if (!s.mig.cardio30) { if (s.settings && +s.settings.cardio === 25) s.settings.cardio = 30; s.mig.cardio30 = true; } // 25 → 30 min (150 min/semana)
    return s;
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) return migrate(Object.assign(defaults(), s)); } catch (e) {}
    return defaults();
  }
  let S = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  const day = k => (S.days[k] = S.days[k] || {});
  const peekDay = k => S.days[k] || {};

  // ---------- treino ----------
  const workoutFor = k => D.SCHEDULE[parse(k).getDay()] || null;
  const e1rm = (w, r) => (w > 0 ? w * (1 + r / 30) : r);
  const isDeload = k => S.deloadWeeks.includes(weekStart(k));
  function sessionsOn(k) { return S.sessions.filter(s => s.date === k); }
  function plannedSets(sess) { return sess.ex.reduce((a, e) => a + e.sets, 0); }
  function doneSets(sess) { return sess.ex.reduce((a, e) => a + e.log.filter(x => x.done && !x.warm).length, 0); }
  function sessComplete(s) { return doneSets(s) >= plannedSets(s); }
  function trainedOn(k) { return sessionsOn(k).some(s => doneSets(s) > 0); }

  // histórico de um exercício (sessões finalizadas, mais recentes primeiro)
  function history(exId, beforeStart) {
    const out = [];
    for (let i = S.sessions.length - 1; i >= 0; i--) {
      const s = S.sessions[i];
      if (beforeStart && s.start >= beforeStart) continue;
      const e = s.ex.find(x => x.id === exId);
      if (e) { const sets = e.log.filter(x => x.done && !x.warm); if (sets.length) out.push({ date: s.date, sets, deload: s.deload }); }
    }
    return out;
  }
  function planned(wKey) {
    return D.WORKOUTS[wKey].ex.map(p => {
      const ex = D.EX[p.id];
      const ov = S.overrides[p.id] || {};
      return Object.assign({}, p, { name: ex.name, grp: ex.grp, comp: !!ex.comp, each: !!ex.each, unit: ex.unit || 'kg' }, ov);
    });
  }
  // sugestão de carga pra hoje
  function suggestion(p) {
    const h = history(p.id)[0];
    if (!h) return { w: p.load, r: null, up: false, last: null };
    const top = Math.max(...h.sets.map(s => s.w));
    const allTop = h.sets.length >= p.sets && h.sets.every(s => s.r >= p.max);
    let w = top, up = false;
    if (allTop && top > 0) { w = round(top * 1.03, top >= 40 ? 2 : 1); if (w <= top) w = top + 1; up = true; }
    return { w, r: up ? p.min : null, up, last: h };
  }
  const round = (x, step) => Math.round(x / step) * step;
  function warmups(p, w) {
    if (!p.comp || !w) return [];
    return [[0.45, 10], [0.65, 5], [0.85, 3]].map(([f, r]) => ({ w: Math.max(round(w * f, 2.5), 2.5), r }));
  }

  // ---------- métricas diárias ----------
  const cardioGoal = k => (k < '2026-12-20' ? 25 : S.settings.cardio); // dias antigos mantêm a meta da época (não muda XP passado)
  const cardioMin = k => (peekDay(k).cardio || []).reduce((a, c) => a + (+c.min || 0), 0);
  const water = k => peekDay(k).water || 0;
  const meals = k => peekDay(k).meals || [];
  const protein = k => Math.round((peekDay(k).protein || 0) + meals(k).reduce((a, m) => a + (+m.p || 0), 0));
  const kcal = k => Math.round(meals(k).reduce((a, m) => a + (+m.kcal || 0), 0));
  // "Tomar T": a cada 15 dias contando da última vez que foi marcado (base: 15/12/2026).
  // Se esquecer no dia, continua aparecendo nos dias seguintes até marcar.
  const T_BASE = '2026-12-15', T_EVERY = 15;
  function tDue(k) {
    let last = T_BASE;
    for (const x of Object.keys(S.days)) if (S.days[x].tt && x < k && x > last) last = x;
    return addDays(last, T_EVERY);
  }
  function mission(k) {
    const w = workoutFor(k), d = peekDay(k), items = [];
    if (w) {
      const done = sessionsOn(k).some(sessComplete);
      items.push({ id: 'treino', label: 'Treino · ' + D.WORKOUTS[w].name, ok: done, info: D.WORKOUTS[w].ex.length + ' exerc.' });
      items.push({ id: 'cardio', label: 'Cardio', ok: cardioMin(k) >= cardioGoal(k), info: cardioMin(k) + ' / ' + cardioGoal(k) + ' min' });
    }
    items.push({ id: 'agua', label: 'Água', ok: water(k) >= S.settings.water, info: (water(k) / 1000).toFixed(1).replace('.', ',') + ' / ' + (S.settings.water / 1000) + ' L' });
    items.push({ id: 'proteina', label: 'Proteína', ok: protein(k) >= S.settings.protein, info: protein(k) + ' / ' + S.settings.protein + ' g' });
    if (d.tt || k >= tDue(k)) { const due = tDue(k), late = Math.round((parse(k) - parse(due)) / 864e5); items.push({ id: 'tt', label: 'Tomar T', ok: !!d.tt, info: d.tt ? '✓ tomado' : late > 0 ? 'atrasado ' + late + ' dia' + (late > 1 ? 's' : '') : 'hoje · a cada 15 dias' }); }
    if (k >= '2026-12-20') items.push({ id: 'creatina', label: 'Tomar creatina', ok: !!d.creatina, info: d.creatina ? '✓ tomada' : 'toque p/ marcar' }); // só a partir do dia em que entrou, p/ não mudar o XP de dias passados
    items.push({ id: 'sono', label: 'Sono registrado', ok: !!(d.sleep && d.sleep.h), info: d.sleep && d.sleep.h ? fmtH(d.sleep.h) : '—' });
    const done = items.filter(i => i.ok).length;
    return { items, done, total: items.length, pct: done / items.length, full: done === items.length };
  }
  const fmtH = h => { const t = Math.round(h * 60); return Math.floor(t / 60) + 'h' + pad(t % 60); };
  function potionsUsed(monthKey) { return Object.keys(S.days).filter(k => k.startsWith(monthKey) && S.days[k].potion).length; }
  const potionsLeft = (k = today()) => Math.max(0, 2 - potionsUsed(k.slice(0, 7)));
  function missed(k) { // treino programado não feito (dia passado)
    return k >= S.profile.startDate && k < today() && !!workoutFor(k) && !trainedOn(k) && !peekDay(k).potion;
  }
  function penaltyTarget(k) { return (workoutFor(k) ? cardioGoal(k) : 0) + 15; }
  function penaltyFor(k) { // penalidade ativa no dia k (porque faltou no dia anterior)
    const y = addDays(k, -1);
    if (!missed(y)) return null;
    const need = penaltyTarget(k);
    return { from: y, need, done: cardioMin(k) >= need, task: '15 min extras de cardio (' + need + ' min no total)' };
  }

  // ---------- motor de XP ----------
  function compute() {
    const log = [];   // {k, xp, txt, t}
    const add = (k, xp, txt, t) => log.push({ k, xp, txt, t: t || 0 });
    const best = {}, lastTop = {}, lastBest = {};
    const prs = [];
    const sess = [...S.sessions].sort((a, b) => a.start - b.start);
    for (const s of sess) {
      let sessXp = 0;
      for (const e of s.ex) {
        const sets = e.log.filter(x => x.done && !x.warm);
        if (!sets.length) continue;
        sets.forEach(() => { add(s.date, 10, null, s.start); sessXp += 10; });
        const top = Math.max(...sets.map(x => x.w || 0));
        const bE = Math.max(...sets.map(x => e1rm(x.w || 0, x.r || 0)));
        if (lastTop[e.id] != null && top > lastTop[e.id] && sets.some(x => x.w === top && x.r >= e.min)) { add(s.date, 40, 'Carga subiu · ' + e.name, s.start); sessXp += 40; }
        if (best[e.id] != null && bE > best[e.id] + 0.01) { add(s.date, 50, 'Novo recorde · ' + e.name, s.start); prs.push({ k: s.date, id: e.id, name: e.name, e: bE, sid: s.id }); sessXp += 50; }
        if (lastBest[e.id] != null && bE < lastBest[e.id] * 0.95 && !s.deload) { add(s.date, -30, 'Queda de desempenho · ' + e.name, s.start); sessXp -= 30; }
        best[e.id] = Math.max(best[e.id] || 0, bE); lastTop[e.id] = top; lastBest[e.id] = bE;
      }
      const miss = plannedSets(s) - doneSets(s);
      if (miss <= 0) { add(s.date, 100, 'Dungeon concluída · ' + s.name, s.start); sessXp += 100; }
      else if (doneSets(s) > 0) { add(s.date, -15 * miss, miss + ' séries não feitas · ' + s.name, s.start); sessXp -= 15 * miss; }
      s.xp = sessXp;
    }
    // dias
    const t = today();
    const keys = new Set(Object.keys(S.days));
    for (let k = S.profile.startDate; k <= t; k = addDays(k, 1)) keys.add(k);
    for (const k of [...keys].sort()) {
      if (k < S.profile.startDate || k > t) continue;
      const d = peekDay(k), past = k < t;
      const cm = cardioMin(k); if (cm) add(k, Math.min(80, cm * 2), 'Cardio · ' + cm + ' min');
      if (d.sleep && d.sleep.h) {
        const h = +d.sleep.h, q = +d.sleep.q || 3;
        if (h >= 8 && q >= 4) add(k, 30, 'Sono de qualidade'); else if (h >= 7) add(k, 20, 'Dormiu bem'); else if (h < 6) add(k, -20, 'Dormiu menos de 6h');
      }
      if (water(k) >= S.settings.water) add(k, 10, 'Meta de água'); else if (past && water(k) < S.settings.water / 2) add(k, -10, 'Água abaixo de 50%');
      if (protein(k) >= S.settings.protein) add(k, 20, 'Meta de proteína'); else if (past && protein(k) < S.settings.protein * 0.7) add(k, -10, 'Proteína abaixo de 70%');
      if (mission(k).full) add(k, 50, 'Missão diária 100%');
      if (missed(k)) add(k, -300, 'Treino perdido · Zona de Penalidade');
      const pen = penaltyFor(k);
      if (pen && pen.done) add(k, 0, 'Penalidade cumprida');
      if (pen && !pen.done && past) add(k, -200, 'Penalidade não cumprida');
    }
    // semana perfeita
    const weeks = new Set(); for (let k = S.profile.startDate; k <= t; k = addDays(k, 1)) weeks.add(weekStart(k));
    for (const w of weeks) {
      const sched = []; for (let i = 0; i < 7; i++) { const k = addDays(w, i); if (workoutFor(k)) sched.push(k); }
      if (sched.length && sched.every(k => k >= S.profile.startDate && sessionsOn(k).some(sessComplete))) add(sched[sched.length - 1], 300, 'Semana perfeita');
    }
    const ctx = { log, add, prs };
    if (window.PB_EXT) window.PB_EXT.extend(ctx);
    log.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
    const total = Math.max(0, log.reduce((a, x) => a + x.xp, 0));
    const res = Object.assign({ log, total, prs }, levelInfo(total));
    if (window.PB_EXT) window.PB_EXT.finish(res, ctx);
    return res;
  }
  const need = n => 1500 + 200 * (n - 1);
  function levelInfo(total) {
    let lv = 1, rest = total;
    while (rest >= need(lv)) { rest -= need(lv); lv++; }
    return { level: lv, into: rest, need: need(lv), rank: rankOf(lv) };
  }
  function rankOf(lv) {
    const R = [['E', 1, [1, 4, 7]], ['D', 10, [10, 13, 17]], ['C', 20, [20, 25, 30]], ['B', 35, [35, 40, 45]], ['A', 50, [50, 58, 66]], ['S', 75, [75]]];
    let r = R[0]; for (const x of R) if (lv >= x[1]) r = x;
    if (r[0] === 'S') return { letter: 'S', div: '', label: 'Rank S' };
    const div = lv >= r[2][2] ? 'I' : lv >= r[2][1] ? 'II' : 'III';
    return { letter: r[0], div, label: 'Rank ' + r[0] + ' · ' + div };
  }

  // ---------- atributos e estatísticas ----------
  function attrs() {
    const t = today(), clamp = x => Math.max(0, Math.min(100, Math.round(x)));
    let sched = 0, done = 0;
    for (let i = 1; i <= 28; i++) { const k = addDays(t, -i); if (k < S.profile.startDate) break; if (workoutFor(k)) { sched++; if (trainedOn(k) || peekDay(k).potion) done++; } }
    let cardio = 0; for (let i = 0; i < 7; i++) cardio += cardioMin(addDays(t, -i));
    let sl = [], goals = 0, gd = 0;
    for (let i = 0; i < 14; i++) { const k = addDays(t, -i); const d = peekDay(k); if (d.sleep && d.sleep.h) sl.push(+d.sleep.h); if (k >= S.profile.startDate && k < t) { gd++; if (water(k) >= S.settings.water) goals += .5; if (protein(k) >= S.settings.protein) goals += .5; } }
    const avgSleep = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : 0;
    let f = 0, n = 0;
    for (const id in D.MAIN_LIFTS) { const h = history(id); n++; if (h.length) f += Math.max(...h[0].sets.map(x => e1rm(x.w, x.r))) / D.MAIN_LIFTS[id]; }
    return {
      FOR: clamp(f / n * 100),
      VIT: sched ? clamp(done / sched * 100) : 0,
      AGI: clamp(cardio / 150 * 100),
      SEN: clamp(avgSleep / 8 * 100),
      INT: gd ? clamp(goals / gd * 100) : 0
    };
  }
  function streak() {
    let n = 0, k = today();
    if (workoutFor(k) && !trainedOn(k)) k = addDays(k, -1);
    for (let i = 0; i < 400; i++, k = addDays(k, -1)) {
      if (k < S.profile.startDate) break;
      if (!workoutFor(k)) continue;
      if (trainedOn(k) || peekDay(k).potion) n++; else break;
    }
    return n;
  }
  function stats() {
    let vol = 0, sets = 0;
    S.sessions.forEach(s => s.ex.forEach(e => e.log.forEach(x => { if (x.done && !x.warm) { vol += (x.w || 0) * (x.r || 0); sets++; } })));
    return { sessions: S.sessions.length, vol, sets };
  }
  function dayStatus(k) {
    const t = today();
    if (k > t || k < S.profile.startDate) return k > t ? 'future' : 'none';
    if (peekDay(k).potion) return 'potion';
    if (missed(k)) return 'missed';
    const m = mission(k);
    if (m.full) return 'full';
    if (!workoutFor(k) && m.done === 0 && k < t) return 'rest';
    return m.done ? 'partial' : (k === t ? 'today' : (workoutFor(k) ? 'partial' : 'rest'));
  }

  window.PB = { get S() { return S; }, set S(v) { S = v; }, KEY, defaults, migrate, save, tDue, day, peekDay, dk, parse, addDays, today, weekStart,
    workoutFor, planned, suggestion, warmups, history, e1rm, sessionsOn, plannedSets, doneSets, sessComplete, trainedOn, isDeload,
    cardioMin, water, protein, meals, kcal, mission, fmtH, potionsLeft, missed, penaltyFor, compute, levelInfo, attrs, streak, stats, dayStatus, round };
})();
