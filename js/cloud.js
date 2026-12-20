/* PB SYSTEM — nuvem (Supabase): login, sincronização, caixa de entrada da band, IA do PB */
(function () {
  const URL_ = 'https://smirjqxveiovxmgtpaqq.supabase.co';
  const KEY = 'sb_publishable_8UoiTHUf4XgDu-mxw2EmhQ_CReTDVVi'; // chave pública (publishable): segura no app, os dados são protegidos por RLS
  const AK = 'pb-auth', MK = 'pb-sync';
  let auth = null; try { auth = JSON.parse(localStorage.getItem(AK)); } catch (e) {}
  let meta = {}; try { meta = JSON.parse(localStorage.getItem(MK)) || {}; } catch (e) {}
  const saveAuth = () => auth ? localStorage.setItem(AK, JSON.stringify(auth)) : localStorage.removeItem(AK);
  const saveMeta = () => localStorage.setItem(MK, JSON.stringify(meta));

  async function req(path, opt = {}, needAuth = true) {
    if (needAuth) await fresh();
    const h = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, opt.headers || {});
    if (needAuth && auth) h.Authorization = 'Bearer ' + auth.access_token;
    const r = await fetch(URL_ + path, Object.assign({}, opt, { headers: h }));
    const txt = await r.text(); let d = null; try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = txt; }
    if (!r.ok) { const m = (d && (d.msg || d.message || d.error_description || d.error)) || ('HTTP ' + r.status); const err = new Error(m); err.status = r.status; err.data = d; throw err; }
    return d;
  }
  function setSession(d) { auth = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000, user: { id: d.user.id, email: d.user.email } }; saveAuth(); }
  async function fresh() {
    if (!auth) throw new Error('Sem login');
    if (Date.now() < auth.expires_at - 60000) return;
    const d = await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: auth.refresh_token }) }, false);
    setSession(d);
  }
  const ptErr = m => /Invalid login/i.test(m) ? 'E-mail ou senha incorretos.' : /already registered/i.test(m) ? 'Esse e-mail já tem conta. Use "Entrar".' : /Signups not allowed/i.test(m) ? 'Cadastros fechados neste Sistema.' : /at least/i.test(m) ? 'A senha precisa ter pelo menos 8 caracteres.' : /Failed to fetch|NetworkError|Load failed/i.test(m) ? 'Sem conexão com a internet.' : m;

  const C = {
    get user() { return auth && auth.user; },
    get meta() { return meta; },
    ptErr,
    async signUp(email, password) { const d = await req('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password }) }, false); if (!d.access_token) throw new Error('Conta criada. Confirme o e-mail e depois toque em Entrar.'); setSession(d); },
    async signIn(email, password) { setSession(await req('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) }, false)); },
    signOut() { auth = null; saveAuth(); meta = {}; saveMeta(); },
    async getRemote() { const r = await req('/rest/v1/pb_state?select=data,updated_at&user_id=eq.' + auth.user.id); return r && r[0] || null; },
    async push(state) {
      const now = new Date().toISOString();
      await req('/rest/v1/pb_state', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: auth.user.id, data: state, updated_at: now }) });
      meta.remoteAt = now; meta.dirty = false; meta.lastSync = Date.now(); saveMeta();
    },
    markDirty() { meta.dirty = true; meta.localAt = new Date().toISOString(); saveMeta(); },
    async inbox() { return await req('/rest/v1/pb_inbox?select=id,payload&consumed=eq.false&order=id.asc') || []; },
    async consume(ids) { if (ids.length) await req('/rest/v1/pb_inbox?id=in.(' + ids.join(',') + ')', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ consumed: true }) }); },
    async newShortcutToken() {
      const a = new Uint8Array(24); crypto.getRandomValues(a);
      const token = 'pbt_' + [...a].map(x => x.toString(16).padStart(2, '0')).join('');
      await req('/rest/v1/pb_tokens?user_id=eq.' + auth.user.id, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      await req('/rest/v1/pb_tokens', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ token, user_id: auth.user.id }) });
      return token;
    },
    ingestUrl: URL_ + '/functions/v1/ingest',
    async ai(body) {
      // 1 tentativa extra só em falha de rede/servidor; se estourar o tempo, não repete (antes podia esperar 80 s)
      for (let i = 0; i < 2; i++) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 30000);
        try { return await req('/functions/v1/pb-ai', { method: 'POST', body: JSON.stringify(body), signal: ctl.signal }); }
        catch (e) {
          if (e.name === 'AbortError') throw new Error('O PB demorou demais pra responder. Tenta de novo em instantes.');
          if (i === 1 || e.status === 401 || e.status === 400 || e.message === 'no_key') throw e;
        }
        finally { clearTimeout(t); }
      }
    }
  };
  window.PB_CLOUD = C;
})();
