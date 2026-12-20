/* PB SYSTEM v2 — Temporadas (8 semanas) + Passe (30 marcos) + Boss da Temporada */
(function () {
  const P = window.PB, D = window.PB_DATA;
  const S = () => P.S;

  const LEN = 56, TIERS = 30, TIER_XP = 600, BOSS_XP = 500, PASS_XP = 150;
  const THEMES = [
    { name: 'O Despertar', c: '#3d8bff', c2: '#0e1d4d', auras: [['Azul Desperto', '#5aa2ff'], ['Relâmpago Azul', '#7fd0ff'], ['Despertar Lendário', '#2f6bff']],
      frames: [['Moldura Desperta', '#3d8bff'], ['Moldura Relâmpago', '#7fd0ff'], ['Moldura do Primeiro Caçador', '#ffffff']],
      titles: ['Recém-Desperto', 'Faísca Azul', 'Olhos do Sistema', 'Caçador Desperto de Verdade'], emb: ['🌅', '⚡', '🔹', '🗡️', '🛡️', '🌀', '👁️', '💠'] },
    { name: 'Sombras de Ferro', c: '#8a96b8', c2: '#1a1f2e', auras: [['Ferro Sombrio', '#9aa6c8'], ['Aço Polido', '#c9d3ea'], ['Sombra de Ferro', '#5c6788']],
      frames: [['Moldura de Ferro', '#8a96b8'], ['Moldura de Aço', '#c9d3ea'], ['Moldura Forjada', '#ffb547']],
      titles: ['Forjado no Ferro', 'Martelo Sombrio', 'Bigorna Viva', 'Lâmina de Ferro'], emb: ['⚙️', '🔩', '⛓️', '🪓', '🔨', '🛠️', '🪨', '🗿'] },
    { name: 'Fúria Carmesim', c: '#ff3d5e', c2: '#3a0d16', auras: [['Brasa', '#ff6b4d'], ['Fúria Carmesim', '#ff3d5e'], ['Sangue de Dragão', '#c4002b']],
      frames: [['Moldura em Brasa', '#ff6b4d'], ['Moldura Carmesim', '#ff3d5e'], ['Moldura do Berserker', '#ffd23d']],
      titles: ['Em Chamas', 'Berserker', 'Coração Carmesim', 'Fúria Imparável'], emb: ['🔥', '🩸', '🌋', '💢', '🐉', '⚔️', '🌶️', '☄️'] },
    { name: 'O Abismo', c: '#6b3dff', c2: '#170c3a', auras: [['Vazio', '#7a52ff'], ['Névoa Abissal', '#a06bff'], ['Abismo Eterno', '#4a1fd1']],
      frames: [['Moldura do Vazio', '#6b3dff'], ['Moldura Abissal', '#a06bff'], ['Moldura do Monarca', '#e0d0ff']],
      titles: ['Andarilho do Vazio', 'Olhar Abissal', 'Senhor das Sombras', 'Monarca do Abismo'], emb: ['🌑', '🕳️', '🦇', '🔮', '🌌', '💀', '🕯️', '🪐'] },
    { name: 'Coroa Dourada', c: '#ffc33d', c2: '#3a2a06', auras: [['Ouro Velho', '#e0a82e'], ['Coroa Solar', '#ffd86b'], ['Realeza', '#ffc33d']],
      frames: [['Moldura Dourada', '#ffc33d'], ['Moldura Solar', '#ffe7a0'], ['Moldura Real', '#ff8a3d']],
      titles: ['Nobre de Ferro', 'Cavaleiro Dourado', 'Herdeiro do Trono', 'Rei das Dungeons'], emb: ['👑', '🏆', '🦁', '⭐', '🪙', '🏰', '🎖️', '☀️'] },
    { name: 'Tempestade Glacial', c: '#36e0ff', c2: '#06283a', auras: [['Geada', '#9cefff'], ['Tempestade', '#36e0ff'], ['Zero Absoluto', '#e6fbff']],
      frames: [['Moldura de Gelo', '#36e0ff'], ['Moldura da Nevasca', '#9cefff'], ['Moldura Glacial', '#ffffff']],
      titles: ['Sangue Frio', 'Coração de Gelo', 'Senhor da Nevasca', 'Tempestade Viva'], emb: ['❄️', '🧊', '🌨️', '🐺', '🏔️', '🌬️', '💎', '🦅'] },
    { name: 'Veneno Esmeralda', c: '#3dff9a', c2: '#06301b', auras: [['Toxina', '#3dff9a'], ['Esmeralda', '#2ed47a'], ['Praga Ancestral', '#a6ff3d']],
      frames: [['Moldura Tóxica', '#3dff9a'], ['Moldura Esmeralda', '#2ed47a'], ['Moldura da Hidra', '#a6ff3d']],
      titles: ['Imune', 'Presa Venenosa', 'Hidra Desperta', 'Predador Esmeralda'], emb: ['🐍', '🧪', '🍀', '🦎', '☠️', '🌿', '🕷️', '🐊'] }
  ];
  // o que cada marco do passe dá (igual em todas as temporadas)
  const PLAN = {};
  [1, 3, 6, 9, 13, 17, 22, 27].forEach((t, i) => PLAN[t] = { type: 'emb', i });
  [2, 8, 11, 16, 19, 23, 26, 29].forEach(t => PLAN[t] = { type: 'xp' });
  [4, 12, 18, 24].forEach(t => PLAN[t] = { type: 'pot' });
  [5, 15, 25].forEach((t, i) => PLAN[t] = { type: 'frame', i });
  [7, 14, 21, 28].forEach((t, i) => PLAN[t] = { type: 'title', i });
  [10, 20].forEach((t, i) => PLAN[t] = { type: 'aura', i });
  PLAN[30] = { type: 'final' };

  const BOSSES = [
    { id: 'supino_reto', name: 'Golem de Aço', icon: '🗿' },
    { id: 'pendulo', name: 'Titã das Profundezas', icon: '🦣' },
    { id: 'puxada_aberta', name: 'Serpente do Abismo', icon: '🐍' },
    { id: 'stiff', name: 'Wyrm Ancestral', icon: '🐲' }
  ];
  const ROMAN = ['', '', ' II', ' III', ' IV', ' V'];

  const days = (a, b) => Math.round((P.parse(b) - P.parse(a)) / 864e5);
  function firstStart() { // seg–qua: começa nesta segunda; qui–dom: na próxima
    const t = P.today(), ws = P.weekStart(t);
    return days(ws, t) <= 2 ? ws : P.addDays(ws, 7);
  }
  function ensure() {
    const s = S();
    if (!s.season) s.season = { start: firstStart(), got: {}, dl: {}, reported: {}, frame: null, emblem: null };
    const z = s.season; z.got = z.got || {}; z.dl = z.dl || {}; z.reported = z.reported || {};
    return z;
  }
  ensure();

  const theme = n => THEMES[(n - 1) % THEMES.length];
  const seasonName = n => 'Temporada ' + n + ' — ' + theme(n).name + ROMAN[Math.floor((n - 1) / THEMES.length) + 1];
  const startOf = n => P.addDays(ensure().start, (n - 1) * LEN);
  const endOf = n => P.addDays(startOf(n), LEN - 1);
  function indexOf(k) { const d = days(ensure().start, k); return d < 0 ? 0 : Math.floor(d / LEN) + 1; }
  const current = () => indexOf(P.today());
  const weekOf = (n, k) => Math.floor(days(startOf(n), k) / 7) + 1;

  // ---------- recompensas ----------
  function reward(n, t) {
    const p = PLAN[t], th = theme(n);
    if (p.type === 'emb') return { type: 'emb', id: 's' + n + 'e' + p.i, icon: th.emb[p.i], name: 'Emblema ' + th.emb[p.i] };
    if (p.type === 'xp') return { type: 'xp', icon: '✨', name: '+' + PASS_XP + ' XP' };
    if (p.type === 'pot') return { type: 'pot', icon: '🧪', name: 'Poção extra' };
    if (p.type === 'frame') return { type: 'frame', id: 's' + n + 'f' + p.i, icon: '🖼️', name: th.frames[p.i][0], c: th.frames[p.i][1] };
    if (p.type === 'title') return { type: 'title', id: 's' + n + 't' + p.i, icon: '🏷️', name: th.titles[p.i] };
    if (p.type === 'aura') return { type: 'aura', id: 's' + n + 'a' + p.i, icon: '🌀', name: 'Aura ' + th.auras[p.i][0], c: th.auras[p.i][1] };
    return { type: 'final', id: 's' + n + 'a2', tid: 's' + n + 'champ', icon: '👑', name: 'Aura ' + th.auras[2][0] + ' + título "Campeão: ' + th.name + '"', c: th.auras[2][1] };
  }
  const tierOf = n => (ensure().got[n] || {}).tier || 0;
  function owned(type) { // todos os itens desbloqueados, de todas as temporadas (colecionáveis)
    const out = [], z = ensure();
    Object.keys(z.got).forEach(n => { n = +n; for (let t = 1; t <= tierOf(n); t++) { const r = reward(n, t); if (r.type === type || (type === 'aura' || type === 'title') && r.type === 'final') out.push(Object.assign({ n, t }, r)); } });
    return out;
  }
  // registra as auras das temporadas no catálogo de auras
  function registerAuras(AURAS) {
    const last = Math.max(1, current());
    for (let n = 1; n <= last; n++) theme(n).auras.forEach((a, i) => { AURAS['s' + n + 'a' + i] = { name: a[0], c: a[1], season: n, how: 'Passe da ' + seasonName(n).split(' — ')[0] + ' · marco ' + (i === 2 ? 30 : (i + 1) * 10) }; });
  }
  function ownedAuras() { return owned('aura').map(r => r.id); }
  function titleList() {
    const out = [], last = Math.max(1, current());
    for (let n = 1; n <= last; n++) {
      theme(n).titles.forEach((nm, i) => out.push({ id: 's' + n + 't' + i, name: nm, how: 'Passe da Temporada ' + n + ' · marco ' + (i + 1) * 7, ok: tierOf(n) >= (i + 1) * 7 }));
      out.push({ id: 's' + n + 'champ', name: 'Campeão: ' + theme(n).name, how: 'Passe da Temporada ' + n + ' · marco 30', ok: tierOf(n) >= 30 });
    }
    return out;
  }
  function potionBonus() { let n = 0; Object.keys(ensure().got).forEach(s => { for (let t = 1; t <= tierOf(+s); t++) if (PLAN[t].type === 'pot') n++; }); return n; }
  function frames() { return owned('frame'); }
  function emblems() { return owned('emb'); }
  function frameColor() { const z = ensure(); const f = frames().find(x => x.id === z.frame); return f ? f.c : null; }
  function emblem() { const z = ensure(); const e = emblems().find(x => x.id === z.emblem); return e ? e.icon : ''; }

  // ---------- passe ----------
  function seasonXp(n, c) {
    const a = startOf(n), b = endOf(n);
    return Math.max(0, c.log.filter(x => x.k >= a && x.k <= b && !(x.txt && x.txt.startsWith('Passe ·'))).reduce((s, x) => s + x.xp, 0));
  }
  function pass(n, c) {
    const xp = seasonXp(n, c), live = Math.min(TIERS, Math.floor(xp / TIER_XP)), tier = Math.max(live, tierOf(n));
    return { n, xp, tier, into: tier >= TIERS ? TIER_XP : xp - tier * TIER_XP, need: TIER_XP };
  }
  // guarda os marcos alcançados (nunca regridem) e devolve os novos
  function update(c) {
    const z = ensure(), n = current(); if (!n) return [];
    const nw = [];
    for (let m = Math.max(1, n - 1); m <= n; m++) {
      if (m < n && P.today() > P.addDays(endOf(m), 1)) continue; // temporada passada: fecha no dia seguinte ao fim
      const p = pass(m, c), g = z.got[m] = z.got[m] || { tier: 0, dates: {} };
      while (g.tier < p.tier) { g.tier++; g.dates[g.tier] = P.today() <= endOf(m) ? P.today() : endOf(m); nw.push(Object.assign({ n: m, t: g.tier }, reward(m, g.tier))); }
    }
    if (nw.length) P.save();
    return nw;
  }

  // ---------- Boss ----------
  function bossOf(n) {
    const b = BOSSES[(n - 1) % BOSSES.length], ex = D.EX[b.id];
    const from = P.addDays(startOf(n), 49), to = P.addDays(endOf(n), 7); // semana 8 + 7 dias de tolerância
    const sets = [];
    [...S().sessions].sort((a, b2) => a.start - b2.start).forEach(s => s.ex.forEach(e => { if (e.id === b.id) e.log.forEach(l => { if (l.done && !l.warm && +l.w > 0) sets.push({ k: s.date, w: +l.w, r: +l.r, e: P.e1rm(+l.w, +l.r) }); }); }));
    // o alvo acompanha a progressão: melhor 1RM estimado até a véspera da janela (ou até hoje, antes dela abrir) + 3% (mín. +2,5 kg)
    const lim = P.today() < from ? P.addDays(P.today(), 1) : from;
    const before = sets.filter(x => x.k < lim);
    const base = before.length ? Math.max(...before.map(x => x.e)) : null;
    const target = base ? Math.ceil(Math.max(base * 1.03, base + 2.5) * 2) / 2 : null;
    const tries = sets.filter(x => x.k >= from && x.k <= to);
    const best = tries.length ? Math.max(...tries.map(x => x.e)) : 0;
    const win = target ? tries.find(x => x.e >= target) : null;
    const t = P.today();
    return Object.assign({}, b, { exName: ex ? ex.name : b.id, n, from, to, base, target, best, win: win || null,
      open: t >= from && t <= to && !win, upcoming: t < from, lost: !win && t > to,
      hp: target ? Math.max(0, Math.round((1 - best / target) * 100)) : 100,
      plan: target ? [1, 3, 5, 8].map(r => ({ r, w: Math.ceil(target / (1 + r / 30) / 2.5) * 2.5 })) : [] });
  }
  function bossWins() {
    const out = [], last = current(); if (!last) return out;
    for (let n = 1; n <= last; n++) { const b = bossOf(n); if (b.win) out.push({ n, k: b.win.k, name: b.name }); }
    return out;
  }

  // ---------- integração com o XP ----------
  function extend(add) {
    const z = ensure();
    Object.keys(z.got).forEach(n => { const g = z.got[n]; for (let t = 1; t <= g.tier; t++) if (PLAN[t].type === 'xp') add(g.dates[t], PASS_XP, 'Passe · marco ' + t + ' da Temporada ' + n); });
    bossWins().forEach(b => add(b.k, BOSS_XP, 'Boss derrotado · ' + b.name));
  }

  // semana 8 = deload automático (uma vez por temporada; se o usuário desligar, fica desligado)
  function tick() {
    const z = ensure(), n = current(); if (!n) return;
    if (!z.dl[n]) { const ws = P.addDays(startOf(n), 49); if (!S().deloadWeeks.includes(ws)) S().deloadWeeks.push(ws); z.dl[n] = true; P.save(); }
  }

  // ---------- relatório da temporada ----------
  function report(n, c) {
    const a = startOf(n), b = endOf(n), inS = k => k >= a && k <= b;
    const ss = S().sessions.filter(s => inS(s.date));
    const lifts = Object.keys(D.MAIN_LIFTS).map(id => {
      const pts = ss.flatMap(s => s.ex.filter(e => e.id === id).map(e => ({ k: s.date, e: Math.max(0, ...e.log.filter(l => l.done && !l.warm).map(l => P.e1rm(+l.w || 0, +l.r || 0))) }))).filter(x => x.e > 0);
      return { id, name: D.EX[id] ? D.EX[id].name : id, first: pts.length ? pts[0].e : null, best: pts.length ? Math.max(...pts.map(x => x.e)) : null };
    });
    const wAvg = (x, y) => { const v = []; for (let k = x; k <= y; k = P.addDays(k, 1)) { const w = +P.peekDay(k).weight; if (w > 0) v.push(w); } return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
    const ws = Object.keys(S().days).sort().filter(k => inS(k) && +S().days[k].waist > 0);
    const sched = []; for (let k = a; k <= b && k <= P.today(); k = P.addDays(k, 1)) if (P.workoutFor(k)) sched.push(k);
    return { n, name: seasonName(n), a, b, xp: seasonXp(n, c), tier: tierOf(n), sessions: ss.length, sched: sched.length, done: sched.filter(k => P.trainedOn(k)).length,
      prs: c.prs.filter(p => inS(p.k)).length, lifts, w0: wAvg(a, P.addDays(a, 6)), w1: wAvg(P.addDays(b, -6), b),
      waist0: ws.length ? +S().days[ws[0]].waist : null, waist1: ws.length ? +S().days[ws[ws.length - 1]].waist : null, boss: bossOf(n) };
  }
  function pendingReport() { const z = ensure(), n = current(); if (n < 2) return null; const m = n - 1; return z.reported[m] ? null : m; }
  function markReported(m) { ensure().reported[m] = true; P.save(); }

  window.PB_SEASON = { LEN, TIERS, TIER_XP, BOSS_XP, PASS_XP, THEMES, PLAN, ensure, theme, seasonName, startOf, endOf, current, weekOf, indexOf,
    reward, tierOf, pass, update, bossOf, bossWins, extend, tick, registerAuras, ownedAuras, titleList, potionBonus, frames, emblems, frameColor, emblem,
    report, pendingReport, markReported };
})();
