/* PB SYSTEM v1.5 — medalhas, títulos, baús, auras, missões secundárias, exames de rank, relatório */
(function () {
  const P = window.PB, D = window.PB_DATA;
  const S = () => P.S;
  const TIERS = ['Bronze', 'Prata', 'Ouro', 'Diamante'], TXP = [100, 250, 500, 1000];
  const TCOL = ['#d08a4e', '#c3cbe0', '#ffc46b', '#7fe3ff'];
  const LET = ['E', 'D', 'C', 'B', 'A', 'S'], LMIN = [1, 10, 20, 35, 50, 75];
  const DIVS = [[1, 4, 7], [10, 13, 17], [20, 25, 30], [35, 40, 45], [50, 58, 66], [75, 75, 75]];

  // garante campos novos no estado
  function ensure() {
    const s = S();
    s.chests = s.chests || {}; s.exams = s.exams || {}; s.auras = s.auras || ['azul'];
    s.aura = s.aura || 'azul'; s.title = s.title || 'desperto';
    s.seen.levelMax = Math.max(s.seen.levelMax || 1, s.seen.level || 1); s.seen.rankBest = s.seen.rankBest || 0;
  }
  ensure();

  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let x = hash(String(seed)) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; };
  function eachDay(fn) { const t = P.today(); for (let k = S().profile.startDate; k <= t; k = P.addDays(k, 1)) fn(k); }
  const sessVol = s => s.ex.reduce((a, e) => a + e.log.reduce((b, l) => b + (l.done && !l.warm ? (+l.w || 0) * (+l.r || 0) : 0), 0), 0);

  // ---------- AURAS ----------
  const AURAS = {
    azul: { name: 'Azul Sombra', c: '#3d8bff' }, ciano: { name: 'Ciano Gélido', c: '#36e0ff' }, roxo: { name: 'Roxo Abissal', c: '#a06bff' },
    verde: { name: 'Verde Tóxico', c: '#3dff9a' }, vermelho: { name: 'Vermelho Fúria', c: '#ff3d5e' }, dourado: { name: 'Dourado Real', c: '#ffc33d' },
    branco: { name: 'Branco Astral', c: '#eaf2ff' }, sombra: { name: 'Sombra Pura', c: '#6b3dff' }
  };
  if (window.PB_SEASON) window.PB_SEASON.registerAuras(AURAS); // auras exclusivas das temporadas
  const RANK_AURA = { D: 'roxo', C: 'ciano', B: 'vermelho', A: 'dourado', S: 'branco' };

  // ---------- MEDALHAS ----------
  const MEDALS = [
    { id: 'dung', name: 'Dungeons concluídas', icon: '⚔️', th: [10, 50, 150, 300], u: '', title: 'Senhor das Dungeons' },
    { id: 'streak', name: 'Maior sequência', icon: '🔥', th: [5, 15, 40, 100], u: ' treinos', max: true, title: 'Inabalável' },
    { id: 'pr', name: 'Recordes quebrados', icon: '🏆', th: [10, 50, 150, 300], u: '', title: 'Quebra-Recordes' },
    { id: 'cardio', name: 'Cardio acumulado', icon: '🏃', th: [500, 2000, 6000, 15000], u: ' min', title: 'Fôlego de Dragão' },
    { id: 'vol', name: 'Volume levantado', icon: '🏋️', th: [50000, 250000, 1000000, 3000000], u: ' kg', title: 'Titã de Ferro' },
    { id: 'perfect', name: 'Semanas perfeitas', icon: '💎', th: [1, 5, 15, 40], u: '', title: 'Perfeccionista' },
    { id: 'mission', name: 'Missões diárias 100%', icon: '✅', th: [10, 50, 150, 365], u: ' dias', title: 'Disciplina Absoluta' },
    { id: 'water', name: 'Metas de água', icon: '💧', th: [10, 60, 180, 365], u: ' dias', title: 'Lorde da Hidratação' },
    { id: 'sleep', name: 'Noites de 7h+', icon: '😴', th: [10, 60, 180, 365], u: ' noites', title: 'Mestre do Descanso' },
    { id: 'boss', name: 'Bosses derrotados', icon: '🐲', th: [1, 3, 6, 12], u: '', title: 'Caçador de Bosses' },
    { id: 'bench', lift: true, ex: 'supino_reto', name: 'Supino reto (1RM est.)', icon: '🦾', th: [80, 100, 120, 140], u: ' kg', max: true, title: 'Peito de Aço' }
  ];
  // ---------- MEDALHAS DE FORÇA (1RM estimado de cada exercício com carga) ----------
  const GICON = { Peito: '🛡️', Costas: '🪽', Ombro: '🎯', 'Ombro posterior': '🎯', Tríceps: '💪', Bíceps: '💪', Braço: '💪', Quadríceps: '🦵', Posterior: '🦵', Glúteos: '🍑', Adutores: '🦵', Abdutores: '🍑', Abdômen: '🧱', Panturrilha: '🦶', Trapézio: '⛰️' };
  const LIFT_F = [1.1, 1.25, 1.5, 1.75], LIFT_XP = [50, 100, 200, 400];
  const nice = x => x >= 20 ? Math.round(x / 2.5) * 2.5 : Math.round(x * 2) / 2;
  function liftMedals() {
    const seen = {}, out = [];
    Object.values(D.WORKOUTS).forEach(w => w.ex.forEach(p => { if (!seen[p.id]) seen[p.id] = p; }));
    Object.keys(seen).forEach(id => {
      const ex = D.EX[id], p = seen[id];
      if (!ex || id === 'supino_reto' || (ex.unit && ex.unit !== 'kg')) return; // supino reto já tem a medalha própria
      let base = p.load > 0 ? P.e1rm(p.load, p.min) : null;
      if (!base) { const h = P.history(id); if (h.length) { const f = h[h.length - 1]; base = Math.max(...f.sets.map(x => P.e1rm(+x.w || 0, +x.r || 0))); } } // sem carga inicial: parte do 1º registro
      if (!(base > 0)) return;
      const th = []; LIFT_F.forEach(f => { let v = nice(base * f); if (th.length && v <= th[th.length - 1]) v = th[th.length - 1] + (v >= 20 ? 2.5 : 0.5); th.push(v); });
      out.push({ id: 'lift_' + id, ex: id, lift: true, name: ex.name + ' (1RM est.)', icon: GICON[ex.grp] || '🏋️', th, u: ' kg', max: true, title: null, xp: LIFT_XP, base: Math.round(base * 10) / 10 });
    });
    return out;
  }
  const allMedals = () => MEDALS.concat(liftMedals());
  function medalEvents(log, prs) {
    const ev = {}; allMedals().forEach(m => ev[m.id] = []);
    const lbest = {};
    const sess = [...S().sessions].sort((a, b) => a.start - b.start);
    let bench = 0;
    sess.forEach(s => {
      if (P.sessComplete(s)) ev.dung.push({ k: s.date, n: 1 });
      ev.vol.push({ k: s.date, n: sessVol(s) });
      const e = s.ex.find(x => x.id === 'supino_reto');
      if (e) e.log.forEach(l => { if (l.done && !l.warm) { const v = P.e1rm(+l.w || 0, +l.r || 0); if (v > bench) { bench = v; ev.bench.push({ k: s.date, n: v }); } } });
      s.ex.forEach(x => { const id = 'lift_' + x.id; if (!ev[id]) return; x.log.forEach(l => { if (l.done && !l.warm && +l.w > 0) { const v = P.e1rm(+l.w, +l.r || 0); if (v > (lbest[id] || 0)) { lbest[id] = v; ev[id].push({ k: s.date, n: v }); } } }); });
    });
    prs.forEach(p => ev.pr.push({ k: p.k, n: 1 }));
    ev.boss = window.PB_SEASON ? window.PB_SEASON.bossWins().map(b => ({ k: b.k, n: 1 })) : [];
    log.forEach(x => { if (x.txt === 'Semana perfeita') ev.perfect.push({ k: x.k, n: 1 }); });
    let run = 0, best = 0;
    eachDay(k => {
      const cm = P.cardioMin(k); if (cm) ev.cardio.push({ k, n: cm });
      if (P.mission(k).full) ev.mission.push({ k, n: 1 });
      if (P.water(k) >= S().settings.water) ev.water.push({ k, n: 1 });
      const d = P.peekDay(k); if (d.sleep && +d.sleep.h >= 7) ev.sleep.push({ k, n: 1 });
      if (P.workoutFor(k)) {
        if (P.trainedOn(k) || d.potion) { run++; if (run > best) { best = run; ev.streak.push({ k, n: best }); } }
        else if (k < P.today()) run = 0;
      }
    });
    return ev;
  }
  function medalState(ev) {
    return allMedals().map(m => {
      let cur = 0; const dates = [];
      ev[m.id].forEach(x => { cur = m.max ? Math.max(cur, x.n) : cur + x.n; m.th.forEach((t, i) => { if (!dates[i] && cur >= t) dates[i] = x.k; }); });
      const tier = dates.filter(Boolean).length - 1;
      return Object.assign({}, m, { cur, tier, dates, next: m.th[tier + 1] || null });
    });
  }

  // ---------- MISSÕES SECUNDÁRIAS (semanais) ----------
  const SIDE = [
    { id: 'cardio150', txt: 'Faça 150 min de cardio', need: 150, f: (ks, c) => ks.reduce((a, k) => a + P.cardioMin(k), 0) },
    { id: 'pr2', txt: 'Quebre 2 recordes', need: 2, f: (ks, c) => c.prs.filter(p => ks.includes(p.k)).length },
    { id: 'agua5', txt: 'Bata a meta de água em 5 dias', need: 5, f: ks => ks.filter(k => P.water(k) >= S().settings.water).length },
    { id: 'prot5', txt: 'Bata a meta de proteína em 5 dias', need: 5, f: ks => ks.filter(k => P.protein(k) >= S().settings.protein).length },
    { id: 'sono5', txt: 'Durma 7h ou mais em 5 noites', need: 5, f: ks => ks.filter(k => { const d = P.peekDay(k); return d.sleep && +d.sleep.h >= 7; }).length },
    { id: 'full3', txt: 'Complete 3 dungeons sem pular séries', need: 3, f: ks => S().sessions.filter(s => ks.includes(s.date) && P.sessComplete(s)).length },
    { id: 'diario4', txt: 'Escreva no Diário em 4 dias', need: 4, f: ks => ks.filter(k => (P.peekDay(k).note || '').trim()).length },
    { id: 'ready4', txt: 'Faça o check-in de prontidão em 4 dias', need: 4, f: ks => ks.filter(k => P.peekDay(k).ready && P.peekDay(k).ready.e).length },
    { id: 'passos3', txt: 'Ande 10.000 passos em 3 dias', need: 3, f: ks => ks.filter(k => (P.peekDay(k).steps || 0) >= 10000).length },
    { id: 'missao3', txt: 'Missão diária 100% em 3 dias', need: 3, f: ks => ks.filter(k => P.mission(k).full).length }
  ];
  function sideFor(ws) {
    const r = rng('side' + ws), pool = SIDE.slice(), out = [];
    while (out.length < 3) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }
  function sideState(ws, c) {
    const t = P.today(), ks = []; for (let i = 0; i < 7; i++) { const k = P.addDays(ws, i); if (k <= t && k >= S().profile.startDate) ks.push(k); }
    return sideFor(ws).map(m => {
      const cur = m.f(ks, c); let doneK = null;
      if (cur >= m.need) { for (let i = 1; i <= ks.length; i++) if (m.f(ks.slice(0, i), c) >= m.need) { doneK = ks[i - 1]; break; } }
      return { id: m.id, txt: m.txt, need: m.need, cur: Math.min(cur, m.need), done: !!doneK, k: doneK };
    });
  }

  // ---------- EXAMES DE RANK ----------
  const EXAMS = {
    D: { dung: 4, pr: 1, mission: 3, cardio: 0, sleep: 0 }, C: { dung: 5, pr: 2, mission: 4, cardio: 120, sleep: 0 },
    B: { dung: 5, pr: 3, mission: 5, cardio: 150, sleep: 0 }, A: { dung: 5, pr: 4, mission: 6, cardio: 180, sleep: 5 },
    S: { dung: 5, pr: 5, mission: 7, cardio: 200, sleep: 5 }
  };
  const EXLBL = { dung: 'Dungeons completas', pr: 'Recordes', mission: 'Missão diária 100% (dias)', cardio: 'Cardio (min)', sleep: 'Noites de 7h+' };
  function examProgress(L, prs) {
    const ex = S().exams[L]; if (!ex || !ex.start) return null;
    const req = EXAMS[L], t = P.today(), end = P.addDays(ex.start, 6);
    const cur = { dung: 0, pr: 0, mission: 0, cardio: 0, sleep: 0 };
    let passed = null;
    for (let k = ex.start; k <= end && k <= t; k = P.addDays(k, 1)) {
      cur.dung += S().sessions.filter(s => s.date === k && P.sessComplete(s)).length;
      cur.pr += prs.filter(p => p.k === k).length;
      if (P.mission(k).full) cur.mission++;
      cur.cardio += P.cardioMin(k);
      const d = P.peekDay(k); if (d.sleep && +d.sleep.h >= 7) cur.sleep++;
      if (!passed && Object.keys(req).every(f => cur[f] >= req[f])) passed = k;
    }
    return { L, req, cur, start: ex.start, end, passed, failed: !passed && end < t, active: !passed && end >= t };
  }

  // ---------- BAÚS ----------
  function chestReward(lv) {
    const r = rng('chest' + lv), rare = lv % 5 === 0;
    const locked = Object.keys(AURAS).filter(a => !S().auras.includes(a) && !Object.values(RANK_AURA).includes(a) && !AURAS[a].season);
    if (rare) return locked.length ? { type: 'aura', id: locked[Math.floor(r() * locked.length)] } : { type: 'potion', n: 2 };
    const x = r();
    if (x < .15 && locked.length) return { type: 'aura', id: locked[Math.floor(r() * locked.length)] };
    if (x < .40) return { type: 'potion', n: 1 };
    return { type: 'xp', n: [100, 150, 200, 250][Math.floor(r() * 4)] };
  }
  function openChest(lv) {
    ensure();
    if (S().chests[lv] || lv > S().seen.levelMax || lv < 2) return null;
    const rw = chestReward(lv); rw.k = P.today();
    if (rw.type === 'aura' && !S().auras.includes(rw.id)) S().auras.push(rw.id);
    S().chests[lv] = rw; P.save(); return rw;
  }
  const pendingChests = () => { ensure(); const o = []; for (let l = 2; l <= S().seen.levelMax; l++) if (!S().chests[l]) o.push(l); return o; };

  // ---------- poções extras dos baús ----------
  const basePotionsLeft = P.potionsLeft;
  P.potionsLeft = function (k = P.today()) {
    ensure();
    const bonus = Object.values(S().chests).reduce((a, r) => a + (r.type === 'potion' ? r.n : 0), 0) + (window.PB_SEASON ? window.PB_SEASON.potionBonus() : 0);
    const byMonth = {}; Object.keys(S().days).forEach(d => { if (S().days[d].potion) byMonth[d.slice(0, 7)] = (byMonth[d.slice(0, 7)] || 0) + 1; });
    const extraUsed = Object.values(byMonth).reduce((a, n) => a + Math.max(0, n - 2), 0);
    return basePotionsLeft(k) + Math.max(0, bonus - extraUsed);
  };

  // ---------- RANK efetivo ----------
  function rankIdx(lv, passedSet) {
    let L = 0;
    for (let i = 1; i < LET.length; i++) if (lv >= LMIN[i] && passedSet.has(LET[i])) L = i;
    const dv = DIVS[L]; const div = L === 5 ? 2 : lv >= dv[2] ? 2 : lv >= dv[1] ? 1 : 0;
    return L * 3 + div;
  }
  const rankLabel = idx => { const L = Math.floor(idx / 3), dv = ['III', 'II', 'I'][idx % 3]; return L === 5 ? { letter: 'S', div: '', label: 'Rank S' } : { letter: LET[L], div: dv, label: 'Rank ' + LET[L] + ' · ' + dv }; };

  // ---------- integração com o motor de XP ----------
  window.PB_EXT = {
    extend(ctx) {
      ensure();
      const { log, add, prs } = ctx;
      // medalhas
      const ms = medalState(medalEvents(log, prs));
      ms.forEach(m => m.dates.forEach((k, i) => { if (k) add(k, (m.xp || TXP)[i], 'Medalha ' + TIERS[i] + ' · ' + m.name); }));
      ctx.medals = ms;
      // missões secundárias
      const weeks = new Set(); eachDay(k => weeks.add(P.weekStart(k)));
      weeks.forEach(ws => sideState(ws, { prs }).forEach(m => { if (m.done) add(m.k, 150, 'Missão secundária · ' + m.txt); }));
      // exames
      const passed = new Set();
      Object.keys(EXAMS).forEach(L => { const e = examProgress(L, prs); if (e && e.passed) { passed.add(L); add(e.passed, 500, 'Exame de Rank ' + L + ' aprovado'); } });
      ctx.passed = passed;
      // temporadas: bônus do passe e Boss
      if (window.PB_SEASON) window.PB_SEASON.extend(add);
      // baús (XP)
      Object.keys(S().chests).forEach(lv => { const r = S().chests[lv]; if (r.type === 'xp') add(r.k, r.n, 'Baú do nível ' + lv); });
    },
    finish(res, ctx) {
      const idx = Math.max(rankIdx(res.level, ctx.passed || new Set()), S().seen.rankBest || 0);
      res.rankIdx = idx; res.rank = rankLabel(idx); res.medals = ctx.medals;
      // exame disponível?
      const L = Math.floor(idx / 3);
      res.examAvail = L < 5 && res.level >= LMIN[L + 1] && !(ctx.passed || new Set()).has(LET[L + 1]) ? LET[L + 1] : null;
    }
  };

  // ---------- títulos ----------
  function titles(c) {
    const out = [{ id: 'desperto', name: 'Caçador Desperto', how: 'Inicial' }];
    const RT = { D: 'Explorador', C: 'Veterano', B: 'Elite', A: 'Comandante', S: 'Soberano do Dragão' };
    const L = Math.floor((c.rankIdx || 0) / 3);
    Object.keys(RT).forEach((r, i) => out.push({ id: 'rank' + r, name: RT[r], how: 'Alcançar o Rank ' + r, ok: L >= i + 1 }));
    (c.medals || []).filter(m => m.title).forEach(m => out.push({ id: 'm_' + m.id, name: m.title, how: 'Medalha de Ouro · ' + m.name, ok: m.tier >= 2 }));
    if (window.PB_SEASON) window.PB_SEASON.titleList().forEach(t => out.push(t));
    out[0].ok = true;
    return out;
  }
  function auraList(c) {
    const L = Math.floor((c.rankIdx || 0) / 3), have = new Set(S().auras.concat(window.PB_SEASON ? window.PB_SEASON.ownedAuras() : []));
    Object.keys(RANK_AURA).forEach((r, i) => { if (L >= i + 1) have.add(RANK_AURA[r]); });
    return Object.keys(AURAS).map(id => Object.assign({ id, ok: have.has(id), how: Object.keys(RANK_AURA).find(r => RANK_AURA[r] === id) ? 'Rank ' + Object.keys(RANK_AURA).find(r => RANK_AURA[r] === id) : 'Baús de nível' }, AURAS[id]));
  }

  // ---------- relatório semanal ----------
  function weekStats(ws, c) {
    const ks = []; for (let i = 0; i < 7; i++) ks.push(P.addDays(ws, i));
    const ss = S().sessions.filter(s => ks.includes(s.date));
    const sl = ks.map(k => P.peekDay(k).sleep).filter(x => x && x.h).map(x => +x.h);
    const w = ks.map(k => P.peekDay(k).weight).filter(Boolean);
    return {
      ws, treinos: ks.filter(k => P.trainedOn(k)).length, prog: ks.filter(k => P.workoutFor(k)).length,
      completos: ss.filter(P.sessComplete).length, vol: ss.reduce((a, s) => a + sessVol(s), 0),
      cardio: ks.reduce((a, k) => a + P.cardioMin(k), 0), sono: sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : 0,
      agua: ks.filter(k => P.water(k) >= S().settings.water).length, prot: ks.filter(k => P.protein(k) >= S().settings.protein).length,
      prs: c.prs.filter(p => ks.includes(p.k)), xp: c.log.filter(x => ks.includes(x.k)).reduce((a, x) => a + x.xp, 0),
      peso: w.length ? w[w.length - 1] : null, faltas: ks.filter(k => P.missed(k)).length
    };
  }

  // ---------- falas do PB ----------
  function pbLine(c) {
    const k = P.today(), h = new Date().getHours(), w = P.workoutFor(k), m = P.mission(k), st = P.streak();
    const pen = P.penaltyFor(k), lines = [];
    if (pen && !pen.done) lines.push('Ei… ontem você faltou. Bora cumprir a penalidade hoje? Eu vou junto.');
    if (c.examAvail) lines.push('Sinto um poder novo… o Exame de Rank ' + c.examAvail + ' está liberado! Vai encarar?');
    if (pendingChests().length) lines.push('Tem baú fechado esperando por você na minha aba! 🎁');
    if (w && !P.trainedOn(k) && h >= 17) lines.push('Já é noite. A dungeon ' + D.WORKOUTS[w].name + ' não vai se limpar sozinha. 🔥');
    if (h >= 16 && P.water(k) < S().settings.water / 2) lines.push('Você bebeu pouca água hoje. Dragão desidratado não cospe fogo. 💧');
    if (c.need - c.into <= 300) lines.push('Faltam só ' + (c.need - c.into) + ' XP pro próximo nível. Tô sentindo!');
    if (st >= 3) lines.push(st + ' treinos seguidos. Isso é disciplina de caçador de verdade.');
    if (m.full) lines.push('Missão diária completa. Orgulho define. 🐉');
    if (!w) lines.push('Hoje é descanso. Músculo cresce na recuperação — come bem e dorme cedo.');
    lines.push('Cada série conta. Bora subir de nível juntos.', 'Foco no progresso, não na perfeição.', 'Eu cuido do XP, você cuida da execução. 💪');
    return lines[0] && lines.length > 3 ? lines[0] : lines[hash(k + h) % lines.length];
  }

  window.PB_SYS = { MEDALS, TIERS, TCOL, TXP, AURAS, EXAMS, EXLBL, LMIN, LET, ensure, medalState, sideState, examProgress, openChest, pendingChests, chestReward, titles, auraList, weekStats, pbLine, sessVol, rankLabel };
})();
